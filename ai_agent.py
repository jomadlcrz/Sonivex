"""Agentic AI assistant ("AI DJ") for Sonivex Local.

Supports both Google Gemini API and local Ollama with tool calling so the agent
can search YouTube, pick the best studio audio uploads, queue downloads, fix
ID3 metadata tags, clean filenames, and organize tracks into genre folders.
"""

from __future__ import annotations

import json
import os
import re
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Callable

from yt_to_mp3 import (
    AUDIO_EXTENSIONS,
    clean_video_title,
    is_valid_audio_file,
    is_valid_youtube_url,
    make_dvd_safe_name,
    search_youtube,
)

MAX_AGENT_STEPS = 8
MAX_QUEUED_PER_RUN = 20
_SAFE_SUBFOLDER_RE = re.compile(r"[^A-Za-z0-9 _\-&]+")

SYSTEM_PROMPT = """You are AI DJ, a helpful local music assistant inside Sonivex Local (a YouTube-to-Audio converter).
You have tools to inspect the user's saved audio library, search YouTube, queue verified YouTube links for download, fix ID3 metadata/filenames, and organize saved tracks into genre/mood subfolders (useful for USB DVD/car players).

Rules:
1. When asked to build a playlist or download songs, ALWAYS call `list_library` first (so you avoid duplicates the user already has), then call `search_youtube` for each song, inspect the results carefully, and pick the best studio audio upload (prefer "- Topic" channels, Official Audio, or Official Music Video; avoid karaoke, covers, 1-hour loops, or unrelated videos unless requested). Then call `queue_download` for each chosen URL.
2. When asked to organize or clean/tag the library, call `list_library` first, then call `rename_and_tag_file` or `organize_into_folder` for the tracks that need it.
3. Never invent or guess YouTube URLs — ONLY queue URLs returned by `search_youtube` or provided by the user.
4. Keep your final reply concise, friendly, and clear about what you queued or organized."""


TOOL_SCHEMAS: list[dict[str, Any]] = [
    {
        "name": "list_library",
        "description": "List saved audio files currently in the user's output folder (filename, format, size, corrupted flag).",
        "parameters": {
            "type": "object",
            "properties": {
                "limit": {
                    "type": "integer",
                    "description": "Max number of filenames to return (default 80).",
                }
            },
        },
    },
    {
        "name": "search_youtube",
        "description": "Search YouTube for a song or video and return top matching results with title, channel, duration, and URL.",
        "parameters": {
            "type": "object",
            "properties": {
                "query": {
                    "type": "string",
                    "description": "Search query, e.g. 'Phil Collins Against All Odds official audio'.",
                },
                "limit": {
                    "type": "integer",
                    "description": "Number of results (1 to 6, default 5).",
                },
            },
            "required": ["query"],
        },
    },
    {
        "name": "queue_download",
        "description": "Add a verified YouTube video URL to Sonivex Local's live download/conversion queue.",
        "parameters": {
            "type": "object",
            "properties": {
                "url": {"type": "string", "description": "Valid YouTube URL from search_youtube."},
                "title": {"type": "string", "description": "Human-readable track title."},
            },
            "required": ["url"],
        },
    },
    {
        "name": "rename_and_tag_file",
        "description": "Update ID3/audio metadata tags (artist, title, genre, year) on an existing saved file and optionally rename it cleanly.",
        "parameters": {
            "type": "object",
            "properties": {
                "filename": {"type": "string", "description": "Current exact filename in the output folder."},
                "artist": {"type": "string", "description": "Artist name."},
                "title": {"type": "string", "description": "Clean song title."},
                "genre": {"type": "string", "description": "Music genre (e.g. Soft Rock, OPM, Pop)."},
                "year": {"type": "string", "description": "Release year (e.g. 1984)."},
                "rename_file": {
                    "type": "boolean",
                    "description": "If true, rename file to 'Artist - Title.<ext>' (default true).",
                },
            },
            "required": ["filename", "title"],
        },
    },
    {
        "name": "organize_into_folder",
        "description": "Move an existing saved audio file into a clean subfolder (e.g. 'OPM', '80s Ballads', 'Rock') inside the output directory.",
        "parameters": {
            "type": "object",
            "properties": {
                "filename": {"type": "string", "description": "Current exact filename in the output folder."},
                "subfolder": {"type": "string", "description": "Target subfolder name (letters, numbers, spaces, hyphens)."},
            },
            "required": ["filename", "subfolder"],
        },
    },
]


def _write_audio_tags(
    path: Path,
    artist: str = "",
    title: str = "",
    genre: str = "",
    year: str = "",
) -> None:
    """Write basic metadata tags to MP3/M4A files using mutagen."""
    ext = path.suffix.lower()
    if ext == ".mp3":
        from mutagen.easyid3 import EasyID3  # type: ignore[import-untyped]
        from mutagen.id3 import ID3NoHeaderError  # type: ignore[import-untyped]

        try:
            tags = EasyID3(str(path))
        except ID3NoHeaderError:
            tags = EasyID3()
        if title:
            tags["title"] = title
        if artist:
            tags["artist"] = artist
        if genre:
            tags["genre"] = genre
        if year:
            tags["date"] = year
        tags.save(str(path))
    elif ext == ".m4a":
        from mutagen.mp4 import MP4  # type: ignore[import-untyped]

        audio = MP4(str(path))
        if title:
            audio["\xa9nam"] = [title]
        if artist:
            audio["\xa9ART"] = [artist]
        if genre:
            audio["\xa9gen"] = [genre]
        if year:
            audio["\xa9day"] = [year]
        audio.save()


def _safe_resolve_in_dir(out_dir: Path, filename: str) -> Path | None:
    if not filename or filename.startswith(("/", "\\")):
        return None
    root = out_dir.resolve()
    try:
        p = (root / filename).resolve()
    except OSError:
        return None
    if root not in p.parents or not p.exists() or not p.is_file():
        return None
    return p


class AgentToolkit:
    """Executes safe local tools on behalf of the AI DJ agent."""

    def __init__(
        self,
        output_dir: Path,
        enqueue_fn: Callable[[str], dict[str, Any]],
        cookies_browser: str = "",
        dvd_safe_names: bool = False,
    ) -> None:
        self.output_dir = output_dir.resolve()
        self.enqueue_fn = enqueue_fn
        self.cookies_browser = cookies_browser
        self.dvd_safe_names = dvd_safe_names
        self.steps: list[str] = []
        self.queued_count = 0
        self.modified_library = False

    def execute(self, name: str, args: dict[str, Any]) -> dict[str, Any]:
        if name == "list_library":
            return self._list_library(int(args.get("limit") or 80))
        if name == "search_youtube":
            return self._search_youtube(str(args.get("query") or ""), int(args.get("limit") or 5))
        if name == "queue_download":
            return self._queue_download(str(args.get("url") or ""), str(args.get("title") or ""))
        if name == "rename_and_tag_file":
            return self._rename_and_tag_file(args)
        if name == "organize_into_folder":
            return self._organize_into_folder(
                str(args.get("filename") or ""),
                str(args.get("subfolder") or ""),
            )
        return {"error": f"Unknown tool: {name}"}

    def _list_library(self, limit: int) -> dict[str, Any]:
        cap = max(1, min(200, limit))
        files: list[dict[str, Any]] = []
        if self.output_dir.exists():
            items = sorted(
                (
                    p
                    for p in self.output_dir.rglob("*")
                    if p.is_file()
                    and p.suffix.lower() in AUDIO_EXTENSIONS
                    and not any(part.startswith(".") for part in p.relative_to(self.output_dir).parts)
                ),
                key=lambda p: p.stat().st_mtime,
                reverse=True,
            )
            for p in items[:cap]:
                rel = p.relative_to(self.output_dir).as_posix()
                folder = p.parent.relative_to(self.output_dir).as_posix() if p.parent != self.output_dir else ""
                files.append(
                    {
                        "filename": rel,
                        "folder": folder,
                        "format": p.suffix.lower().lstrip("."),
                        "corrupted": not is_valid_audio_file(p),
                    }
                )
        self.steps.append(f"Checked library ({len(files)} tracks)")
        return {"total_shown": len(files), "files": files}

    def _search_youtube(self, query: str, limit: int) -> dict[str, Any]:
        q = query.strip()
        if not q:
            return {"error": "Empty query."}
        results = search_youtube(q, limit=max(1, min(6, limit)), cookies_browser=self.cookies_browser)
        self.steps.append(f'Searched YouTube for "{q}" ({len(results)} results)')
        return {
            "results": [
                {
                    "title": r["title"],
                    "channel": r["channel"],
                    "duration_sec": r["duration"],
                    "url": r["url"],
                }
                for r in results
            ]
        }

    def _queue_download(self, url: str, title: str) -> dict[str, Any]:
        if self.queued_count >= MAX_QUEUED_PER_RUN:
            return {"error": f"Reached max {MAX_QUEUED_PER_RUN} queued tracks per request."}
        if not is_valid_youtube_url(url):
            return {"error": "Invalid YouTube URL."}
        job = self.enqueue_fn(url)
        self.queued_count += 1
        label = title.strip() or url
        self.steps.append(f'Queued "{label}"')
        return {"queued": True, "job_id": job.get("job_id", "")}

    def _rename_and_tag_file(self, args: dict[str, Any]) -> dict[str, Any]:
        filename = str(args.get("filename") or "")
        path = _safe_resolve_in_dir(self.output_dir, filename)
        if not path:
            return {"error": f"File not found: {filename}"}
        if not is_valid_audio_file(path):
            return {"error": f"Cannot tag corrupted file: {filename}"}

        artist = str(args.get("artist") or "").strip()
        title = str(args.get("title") or "").strip()
        genre = str(args.get("genre") or "").strip()
        year = str(args.get("year") or "").strip()
        rename_file = bool(args.get("rename_file", True))

        try:
            _write_audio_tags(path, artist=artist, title=title, genre=genre, year=year)
        except Exception as exc:
            return {"error": f"Tagging failed: {exc}"}

        final_path = path
        if rename_file and title:
            raw_stem = f"{artist} - {title}" if artist else title
            stem = clean_video_title(raw_stem)
            if self.dvd_safe_names:
                stem = make_dvd_safe_name(stem)
            target = path.with_name(f"{stem}{path.suffix}")
            if target.resolve() != path.resolve() and not target.exists():
                try:
                    path.rename(target)
                    final_path = target
                except OSError:
                    pass

        self.modified_library = True
        self.steps.append(f'Tagged & cleaned "{final_path.name}"')
        return {"updated": True, "filename": final_path.name}

    def _organize_into_folder(self, filename: str, subfolder: str) -> dict[str, Any]:
        path = _safe_resolve_in_dir(self.output_dir, filename)
        if not path:
            return {"error": f"File not found: {filename}"}
        safe_sub = _SAFE_SUBFOLDER_RE.sub("", subfolder.strip()).strip(" .-_")
        if not safe_sub:
            return {"error": "Invalid subfolder name."}
        dest_dir = (self.output_dir / safe_sub).resolve()
        if dest_dir.parent != self.output_dir.resolve():
            return {"error": "Invalid subfolder path."}
        dest_dir.mkdir(parents=True, exist_ok=True)
        dest_file = dest_dir / path.name
        if dest_file.exists():
            return {"error": f"Already exists in {safe_sub}/"}
        try:
            path.rename(dest_file)
        except OSError as exc:
            return {"error": f"Move failed: {exc}"}

        self.modified_library = True
        self.steps.append(f'Moved "{path.name}" → {safe_sub}/')
        return {"moved": True, "destination": f"{safe_sub}/{path.name}"}


def _http_post_json(url: str, payload: dict[str, Any], headers: dict[str, str] | None = None, timeout: int = 60) -> dict[str, Any]:
    req_headers = {"Content-Type": "application/json"}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers=req_headers,
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="ignore")
        try:
            err_json = json.loads(body)
            msg = err_json.get("error", {}).get("message") or err_json.get("error") or body
        except Exception:
            msg = body or f"HTTP {exc.code}"
        raise RuntimeError(f"AI provider error ({exc.code}): {msg}") from exc
    except Exception as exc:
        raise RuntimeError(f"Could not reach AI provider: {exc}") from exc


def _run_gemini_loop(
    prompt: str,
    api_key: str,
    model: str,
    toolkit: AgentToolkit,
    history: list[dict[str, str]] | None = None,
) -> str:
    key = api_key.strip() or os.environ.get("GEMINI_API_KEY", "").strip()
    if not key:
        raise ValueError(
            "Gemini API key is not set. Add your free key in Settings → AI Assistant (or switch to local Ollama)."
        )

    model_name = model.strip() or "gemini-2.5-flash"
    endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={key}"

    contents: list[dict[str, Any]] = []
    for item in (history or [])[-10:]:
        role = "model" if item.get("role") == "assistant" else "user"
        text = str(item.get("text") or "").strip()
        if text:
            contents.append({"role": role, "parts": [{"text": text}]})
    contents.append({"role": "user", "parts": [{"text": prompt}]})
    tools_payload = [{"functionDeclarations": TOOL_SCHEMAS}]

    for _ in range(MAX_AGENT_STEPS):
        body = {
            "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]},
            "contents": contents,
            "tools": tools_payload,
            "generationConfig": {"temperature": 0.4},
        }
        data = _http_post_json(endpoint, body)
        candidates = data.get("candidates") or []
        if not candidates:
            return "The AI returned no response."

        model_content = candidates[0].get("content") or {}
        parts = model_content.get("parts") or []
        contents.append({"role": "model", "parts": parts})

        fn_calls = [p["functionCall"] for p in parts if "functionCall" in p]
        if not fn_calls:
            texts = [p.get("text", "") for p in parts if "text" in p]
            return "\n".join(t for t in texts if t).strip() or "Done."

        response_parts: list[dict[str, Any]] = []
        for fc in fn_calls:
            fn_name = str(fc.get("name") or "")
            fn_args = fc.get("args") or {}
            result = toolkit.execute(fn_name, fn_args)
            response_parts.append(
                {
                    "functionResponse": {
                        "name": fn_name,
                        "response": result,
                    }
                }
            )
        contents.append({"role": "user", "parts": response_parts})

    return "Finished executing the requested steps."


def _run_ollama_loop(
    prompt: str,
    base_url: str,
    model: str,
    toolkit: AgentToolkit,
    history: list[dict[str, str]] | None = None,
) -> str:
    root = (base_url.strip() or "http://127.0.0.1:11434").rstrip("/")
    model_name = model.strip() or "llama3.2"
    endpoint = f"{root}/api/chat"

    ollama_tools = [{"type": "function", "function": schema} for schema in TOOL_SCHEMAS]
    messages: list[dict[str, Any]] = [{"role": "system", "content": SYSTEM_PROMPT}]
    for item in (history or [])[-10:]:
        role = "assistant" if item.get("role") == "assistant" else "user"
        text = str(item.get("text") or "").strip()
        if text:
            messages.append({"role": role, "content": text})
    messages.append({"role": "user", "content": prompt})

    for _ in range(MAX_AGENT_STEPS):
        body = {
            "model": model_name,
            "messages": messages,
            "tools": ollama_tools,
            "stream": False,
        }
        data = _http_post_json(endpoint, body, timeout=120)
        msg = data.get("message") or {}
        messages.append(msg)

        tool_calls = msg.get("tool_calls") or []
        if not tool_calls:
            return str(msg.get("content") or "").strip() or "Done."

        for tc in tool_calls:
            fn = tc.get("function") or {}
            fn_name = str(fn.get("name") or "")
            fn_args = fn.get("arguments") or {}
            if isinstance(fn_args, str):
                try:
                    fn_args = json.loads(fn_args)
                except Exception:
                    fn_args = {}
            result = toolkit.execute(fn_name, fn_args)
            messages.append({"role": "tool", "content": json.dumps(result)})

    return "Finished executing the requested steps."


def run_ai_agent(
    prompt: str,
    provider: str,
    api_key: str,
    model: str,
    ollama_url: str,
    output_dir: Path,
    enqueue_fn: Callable[[str], dict[str, Any]],
    cookies_browser: str = "",
    dvd_safe_names: bool = False,
    history: list[dict[str, str]] | None = None,
) -> dict[str, Any]:
    """Run the AI DJ agent loop and return reply, executed steps, and counters."""
    cleaned = prompt.strip()
    if not cleaned:
        raise ValueError("Enter an instruction for AI DJ.")

    toolkit = AgentToolkit(
        output_dir=output_dir,
        enqueue_fn=enqueue_fn,
        cookies_browser=cookies_browser,
        dvd_safe_names=dvd_safe_names,
    )

    prov = (provider or "gemini").strip().lower()
    if prov == "ollama":
        reply = _run_ollama_loop(cleaned, ollama_url, model, toolkit, history=history)
    else:
        reply = _run_gemini_loop(cleaned, api_key, model, toolkit, history=history)

    return {
        "reply": reply,
        "steps": toolkit.steps,
        "queued_count": toolkit.queued_count,
        "modified_library": toolkit.modified_library,
    }
