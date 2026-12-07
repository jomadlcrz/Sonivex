"""Local FastAPI web application for converting YouTube videos to MP3 / M4A / WAV."""

from __future__ import annotations

import asyncio
import importlib.metadata
import io
import json
import os
import queue
import re
import shutil
import socket
import subprocess
import sys
import threading
import time
import uuid
import zipfile
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any
import urllib.error
import urllib.request
from urllib.parse import quote, urlencode

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.responses import FileResponse, HTMLResponse, Response, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from ai_agent import run_ai_agent
from lyrics_aligner import align_lyrics_to_audio, is_aligner_available
from yt_to_mp3 import (
    ALLOWED_BITRATES,
    ALLOWED_COOKIE_BROWSERS,
    ALLOWED_FORMATS,
    ARCHIVE_FILENAME,
    AUDIO_EXTENSIONS,
    AlreadyDownloaded,
    ConversionCancelled,
    download_mp3,
    eject_removable_drive,
    get_audio_stream_info,
    get_ffmpeg_path,
    get_ytdlp_version,
    has_ffprobe,
    is_file_normalized,
    is_valid_audio_file,
    is_valid_youtube_url,
    list_removable_drives,
    load_normalized_set,
    parse_timestamp,
    preview_usb_sync,
    preview_youtube_url,
    record_normalized_file,
    reencode_audio_file,
    remove_file_from_archive,
    search_youtube,
    sync_library_to_usb,
    update_archive_mapping,
)

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
DEFAULT_DOWNLOADS_DIR = Path(os.environ.get("SONIVEX_DOWNLOADS_DIR", str(BASE_DIR / "downloads")))
DEFAULT_BACKUP_DIR = Path.home() / "Music" / "Sonivex Backup"
SETTINGS_FILE = Path(os.environ.get("SONIVEX_SETTINGS_PATH", str(BASE_DIR / "settings.json")))
SETTINGS_FILE.parent.mkdir(parents=True, exist_ok=True)
DEFAULT_DOWNLOADS_DIR.mkdir(parents=True, exist_ok=True)

MIME_BY_EXT = {
    ".mp3": "audio/mpeg",
    ".m4a": "audio/mp4",
    ".wav": "audio/wav",
}
_INVALID_NAME_CHARS = re.compile(r'[<>:"/\\|?*\x00-\x1f]')

SERVER_BOOT_ID = uuid.uuid4().hex[:10]
_settings_rev = 0
_settings_file_mtime = 0

app = FastAPI(title="Sonivex Local — YouTube to Audio", version="1.2.0")
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.on_event("startup")
async def _silence_windows_proactor_reset() -> None:
    """Suppress harmless WinError 10054 socket reset tracebacks when browsers abort 206 audio streams."""
    if sys.platform != "win32":
        return
    loop = asyncio.get_running_loop()
    prev_handler = loop.get_exception_handler()

    def _handler(lp: asyncio.AbstractEventLoop, context: dict[str, Any]) -> None:
        exc = context.get("exception")
        if isinstance(exc, ConnectionResetError) and getattr(exc, "winerror", None) == 10054:
            return
        if prev_handler is not None:
            prev_handler(lp, context)
        else:
            lp.default_exception_handler(context)

    loop.set_exception_handler(_handler)


@app.middleware("http")
async def _no_cache_static_middleware(request: Request, call_next):
    response = await call_next(request)
    path = request.url.path
    if path.startswith("/static/") and path.endswith((".js", ".css", ".html")):
        response.headers["Cache-Control"] = "no-cache, must-revalidate"
    return response


def _load_settings() -> dict[str, Any]:
    defaults: dict[str, Any] = {
        "output_dir": str(DEFAULT_DOWNLOADS_DIR),
        "backup_dir": str(DEFAULT_BACKUP_DIR),
        "clean_titles": True,
        "dvd_safe_names": False,
        "sponsorblock_music": False,
        "normalize_audio": False,
        "skip_duplicates": True,
        "cookies_browser": "",
        "ai_provider": "gemini",
        "ai_api_key": "",
        "ai_model": "gemini-2.5-flash",
        "ai_ollama_url": "http://127.0.0.1:11434",
    }
    if not SETTINGS_FILE.exists():
        return defaults
    try:
        data = json.loads(SETTINGS_FILE.read_text(encoding="utf-8"))
        out = str(data.get("output_dir") or "").strip()
        if out:
            defaults["output_dir"] = out
        bkp = str(data.get("backup_dir") or "").strip()
        if bkp:
            defaults["backup_dir"] = bkp
        for key in (
            "clean_titles",
            "dvd_safe_names",
            "sponsorblock_music",
            "normalize_audio",
            "skip_duplicates",
        ):
            if key in data:
                defaults[key] = bool(data[key])
        browser = str(data.get("cookies_browser") or "").strip().lower()
        if browser in ALLOWED_COOKIE_BROWSERS:
            defaults["cookies_browser"] = browser
        prov = str(data.get("ai_provider") or "").strip().lower()
        if prov in ("gemini", "ollama"):
            defaults["ai_provider"] = prov
        if isinstance(data.get("ai_api_key"), str):
            defaults["ai_api_key"] = data["ai_api_key"].strip()
        if isinstance(data.get("ai_model"), str) and data["ai_model"].strip():
            defaults["ai_model"] = data["ai_model"].strip()
        if isinstance(data.get("ai_ollama_url"), str) and data["ai_ollama_url"].strip():
            defaults["ai_ollama_url"] = data["ai_ollama_url"].strip()
    except Exception:
        pass
    return defaults


def _save_settings(settings: dict[str, Any]) -> None:
    SETTINGS_FILE.write_text(json.dumps(settings, indent=2), encoding="utf-8")


_settings_lock = threading.RLock()
_settings: dict[str, Any] = _load_settings()


def _get_output_dir() -> Path:
    with _settings_lock:
        raw = str(_settings.get("output_dir") or DEFAULT_DOWNLOADS_DIR)
    path = Path(raw).expanduser().resolve()
    path.mkdir(parents=True, exist_ok=True)
    return path


def _get_backup_dir() -> Path:
    with _settings_lock:
        raw = str(_settings.get("backup_dir") or DEFAULT_BACKUP_DIR)
    return Path(raw).expanduser().resolve()


class ConvertRequest(BaseModel):
    url: str | None = None
    urls: list[str] = Field(default_factory=list)
    bitrate: str = "320"
    audio_format: str = "mp3"
    embed_metadata: bool = True
    embed_thumbnail: bool = True
    clean_titles: bool | None = None
    dvd_safe_names: bool | None = None
    sponsorblock_music: bool | None = None
    normalize_audio: bool | None = None
    skip_duplicates: bool | None = None
    allow_playlist: bool = False
    start_time: str | None = None
    end_time: str | None = None


class SettingsRequest(BaseModel):
    output_dir: str | None = None
    backup_dir: str | None = None
    clean_titles: bool | None = None
    dvd_safe_names: bool | None = None
    sponsorblock_music: bool | None = None
    normalize_audio: bool | None = None
    skip_duplicates: bool | None = None
    cookies_browser: str | None = None
    ai_provider: str | None = None
    ai_api_key: str | None = None
    ai_model: str | None = None
    ai_ollama_url: str | None = None


class AiRunRequest(BaseModel):
    prompt: str
    history: list[dict[str, str]] = Field(default_factory=list)
    bitrate: str = "320"
    audio_format: str = "mp3"
    embed_metadata: bool = True
    embed_thumbnail: bool = True


class RenameRequest(BaseModel):
    new_name: str


class UsbSyncRequest(BaseModel):
    drive_path: str
    subfolder: str = "Sonivex Music"
    dvd_safe: bool = True


class UsbEjectRequest(BaseModel):
    drive_path: str


class ReencodeRequest(BaseModel):
    bitrate: str = "320"
    normalize: bool = True
    dvd_safe_names: bool = False


@dataclass
class ConversionJob:
    job_id: str
    url: str
    bitrate: str
    audio_format: str
    embed_metadata: bool
    embed_thumbnail: bool
    clean_titles: bool
    dvd_safe_names: bool
    sponsorblock_music: bool
    normalize_audio: bool
    skip_duplicates: bool
    cookies_browser: str
    allow_playlist: bool
    output_dir: str
    start_time: str | None = None
    end_time: str | None = None
    status: str = "queued"  # queued | running | completed | skipped | error | cancelled
    stage: str = "queued"
    percent: float = 0.0
    speed: str = ""
    eta: str = ""
    title: str = ""
    thumbnail: str = ""
    current_index: int = 1
    total_items: int = 1
    results: list[dict[str, Any]] = field(default_factory=list)
    error: str = ""
    created_at: float = field(default_factory=time.time)
    updated_at: float = field(default_factory=time.time)
    cancel_event: threading.Event = field(default_factory=threading.Event)

    def snapshot(self) -> dict[str, Any]:
        return {
            "job_id": self.job_id,
            "url": self.url,
            "bitrate": self.bitrate,
            "audio_format": self.audio_format,
            "start_time": self.start_time or "",
            "end_time": self.end_time or "",
            "status": self.status,
            "stage": self.stage,
            "percent": self.percent,
            "speed": self.speed,
            "eta": self.eta,
            "title": self.title,
            "thumbnail": self.thumbnail,
            "current_index": self.current_index,
            "total_items": self.total_items,
            "results": self.results,
            "error": self.error,
            "created_at": self.created_at,
        }


_jobs: dict[str, ConversionJob] = {}
_job_order: list[str] = []
_jobs_lock = threading.Lock()
_queue_version = 0
_work_queue: queue.Queue[str] = queue.Queue()
_update_lock = threading.Lock()


def _bump_queue_version() -> None:
    global _queue_version
    _queue_version += 1


def _queue_snapshot() -> dict[str, Any]:
    with _jobs_lock:
        items = [_jobs[jid].snapshot() for jid in reversed(_job_order) if jid in _jobs]
        active_count = sum(1 for item in items if item["status"] in ("queued", "running"))
    return {
        "jobs": items,
        "active_count": active_count,
    }


def _execute_job(job: ConversionJob) -> None:
    if job.cancel_event.is_set():
        with _jobs_lock:
            job.status = "cancelled"
            job.stage = "cancelled"
            job.error = "Cancelled before starting."
            job.updated_at = time.time()
            _bump_queue_version()
        return

    with _jobs_lock:
        job.status = "running"
        job.stage = "fetching"
        job.updated_at = time.time()
        _bump_queue_version()

    try:
        def on_progress(update: dict[str, Any]) -> None:
            with _jobs_lock:
                job.stage = str(update.get("stage") or "downloading")
                job.percent = float(update.get("percent") or 0.0)
                job.speed = str(update.get("speed") or "")
                job.eta = str(update.get("eta") or "")
                if update.get("title"):
                    job.title = str(update["title"])
                if update.get("thumbnail"):
                    job.thumbnail = str(update["thumbnail"])
                job.current_index = int(update.get("current_index") or 1)
                job.total_items = int(update.get("total_items") or 1)
                job.updated_at = time.time()
                _bump_queue_version()

        files = download_mp3(
            url=job.url,
            output_dir=job.output_dir,
            bitrate=job.bitrate,
            audio_format=job.audio_format,
            embed_metadata=job.embed_metadata,
            embed_thumbnail=job.embed_thumbnail,
            clean_titles=job.clean_titles,
            dvd_safe_names=job.dvd_safe_names,
            sponsorblock_music=job.sponsorblock_music,
            normalize_audio=job.normalize_audio,
            skip_duplicates=job.skip_duplicates,
            cookies_browser=job.cookies_browser,
            allow_playlist=job.allow_playlist,
            start_time=job.start_time,
            end_time=job.end_time,
            progress_callback=on_progress,
            cancel_event=job.cancel_event,
        )

        with _jobs_lock:
            job.results = files
            if files and not job.title:
                job.title = str(files[0].get("title") or "")
            if files and not job.thumbnail and files[0].get("thumbnail"):
                job.thumbnail = str(files[0]["thumbnail"])
            job.stage = "done"
            job.percent = 100.0
            job.speed = ""
            job.eta = ""
            job.status = "completed"
    except AlreadyDownloaded as exc:
        with _jobs_lock:
            job.status = "skipped"
            job.stage = "skipped"
            job.percent = 100.0
            job.speed = ""
            job.eta = ""
            job.error = str(exc)
    except ConversionCancelled:
        with _jobs_lock:
            job.status = "cancelled"
            job.stage = "cancelled"
            job.error = "Conversion cancelled."
    except Exception as exc:
        raw_msg = str(exc).strip()
        if raw_msg.startswith("ERROR:"):
            raw_msg = raw_msg[len("ERROR:") :].strip()
        with _jobs_lock:
            job.status = "error"
            job.stage = "error"
            job.error = raw_msg or "Failed to convert this video."
    finally:
        with _jobs_lock:
            job.updated_at = time.time()
            _bump_queue_version()


def _queue_worker_loop() -> None:
    while True:
        job_id = _work_queue.get()
        try:
            with _jobs_lock:
                job = _jobs.get(job_id)
            if job is not None:
                _execute_job(job)
        finally:
            _work_queue.task_done()


_worker_thread = threading.Thread(target=_queue_worker_loop, daemon=True)
_worker_thread.start()


def _resolve_download_file(filename: str) -> Path:
    """Resolve a relative path safely within current output_dir (supports subfolders, blocks traversal)."""
    out_dir = _get_output_dir().resolve()
    if not filename or filename.startswith(("/", "\\")):
        raise HTTPException(status_code=400, detail="Invalid filename.")
    try:
        candidate = (out_dir / filename).resolve()
    except OSError as exc:
        raise HTTPException(status_code=400, detail="Invalid filename.") from exc
    if out_dir not in candidate.parents:
        raise HTTPException(status_code=400, detail="Invalid filename.")
    if not candidate.exists() or not candidate.is_file():
        raise HTTPException(status_code=404, detail="File not found.")
    return candidate


def _iter_audio_files(out_dir: Path) -> list[Path]:
    """Return all non-hidden audio files in out_dir and its subfolders, newest first."""
    if not out_dir.exists():
        return []
    found = [
        p
        for p in out_dir.rglob("*")
        if p.is_file()
        and p.suffix.lower() in AUDIO_EXTENSIONS
        and not any(part.startswith(".") for part in p.relative_to(out_dir).parts)
    ]
    found.sort(key=lambda p: p.stat().st_mtime, reverse=True)
    return found


def _read_audio_info(path: Path) -> tuple[float, int, bool]:
    """Return (duration_seconds, bitrate_kbps, has_cover) using mutagen for MP3/M4A/WAV."""
    try:
        import mutagen  # type: ignore[import-untyped]

        audio = mutagen.File(str(path))
        if audio and audio.info:
            duration = float(getattr(audio.info, "length", 0.0) or 0.0)
            bitrate_raw = getattr(audio.info, "bitrate", 0) or 0
            bitrate = int(round(bitrate_raw / 1000)) if bitrate_raw else 0
            has_cover = False
            tags = getattr(audio, "tags", None)
            if tags:
                if hasattr(tags, "getall") and tags.getall("APIC"):
                    has_cover = True
                elif "covr" in tags and tags["covr"]:
                    has_cover = True
            return duration, bitrate, has_cover
    except Exception:
        pass
    return 0.0, 0, False


def _extract_cover_art(path: Path) -> tuple[bytes, str] | None:
    """Extract embedded cover art bytes and MIME type from an MP3 or M4A file."""
    ext = path.suffix.lower()
    try:
        if ext == ".mp3":
            from mutagen.id3 import ID3  # type: ignore[import-untyped]

            tags = ID3(str(path))
            for frame in tags.getall("APIC"):
                if frame.data:
                    return bytes(frame.data), (frame.mime or "image/jpeg")
        elif ext == ".m4a":
            from mutagen.mp4 import MP4  # type: ignore[import-untyped]

            audio = MP4(str(path))
            covr = audio.get("covr") or []
            if covr:
                raw = bytes(covr[0])
                mime = "image/png" if raw.startswith(b"\x89PNG") else "image/jpeg"
                return raw, mime
    except Exception:
        pass
    return None


def _installed_ytdlp_version() -> str:
    try:
        return importlib.metadata.version("yt-dlp")
    except Exception:
        return get_ytdlp_version()


def _asset_mtime(filename: str) -> str:
    try:
        return str((STATIC_DIR / filename).stat().st_mtime_ns)
    except OSError:
        return "0"


def _library_signature() -> str:
    """Fast filesystem signature of the current output folder for live change detection."""
    out_dir = _get_output_dir()
    backup_dir = _get_backup_dir().resolve()
    count = 0
    total_size = 0
    max_mtime = 0
    names_hash = 0
    try:
        for p in _iter_audio_files(out_dir):
            try:
                if p.resolve().is_relative_to(backup_dir):
                    continue
                st = p.stat()
                count += 1
                total_size += st.st_size
                if st.st_mtime_ns > max_mtime:
                    max_mtime = st.st_mtime_ns
                names_hash = (names_hash * 31 + hash(p.name)) & 0xFFFFFFFF
            except OSError:
                continue
    except OSError:
        pass
    return f"{out_dir}|{count}|{total_size}|{max_mtime}|{names_hash}"


def _sync_settings_from_disk_if_changed() -> None:
    """Reload settings.json automatically if edited externally on disk."""
    global _settings_rev, _settings_file_mtime
    try:
        if not SETTINGS_FILE.exists():
            return
        mtime = SETTINGS_FILE.stat().st_mtime_ns
        if _settings_file_mtime == 0:
            _settings_file_mtime = mtime
            return
        if mtime != _settings_file_mtime:
            with _settings_lock:
                _settings.clear()
                _settings.update(_load_settings())
                _settings_file_mtime = mtime
                _settings_rev += 1
    except OSError:
        pass


def _build_live_state() -> dict[str, Any]:
    _sync_settings_from_disk_if_changed()
    with _reencode_lock:
        reencode_running = bool(_reencode_state.get("running", False))
    try:
        usb_drives = list_removable_drives()
    except Exception:
        usb_drives = []
    return {
        "boot_id": SERVER_BOOT_ID,
        "css_v": _asset_mtime("styles.css"),
        "js_v": _asset_mtime("app.js"),
        "html_v": _asset_mtime("index.html"),
        "library_sig": _library_signature(),
        "settings_rev": _settings_rev,
        "reencode_running": reencode_running,
        "usb_drives": usb_drives,
    }


@app.get("/")
def serve_index() -> HTMLResponse:
    index_file = STATIC_DIR / "index.html"
    if not index_file.exists():
        raise HTTPException(status_code=500, detail="Frontend assets missing.")
    html = index_file.read_text(encoding="utf-8")
    css_v = _asset_mtime("styles.css")
    js_v = _asset_mtime("app.js")
    html = re.sub(r'(/static/styles\.css)(\?v=[^"\']*)?', rf'\1?v={css_v}', html)
    html = re.sub(r'(/static/app\.js)(\?v=[^"\']*)?', rf'\1?v={js_v}', html)
    return HTMLResponse(
        content=html,
        headers={"Cache-Control": "no-store, no-cache, must-revalidate"},
    )


@app.get("/api/live/state")
def get_live_state() -> dict[str, Any]:
    return _build_live_state()


@app.get("/api/live/events")
async def stream_live_events(request: Request) -> StreamingResponse:
    """Server-Sent Events stream for dynamic library, USB, settings, and asset updates."""

    async def event_generator():
        last_payload = ""
        ticks_since_send = 0
        try:
            while True:
                if await request.is_disconnected():
                    break
                state = await asyncio.to_thread(_build_live_state)
                encoded = json.dumps(state, separators=(",", ":"), sort_keys=True)
                if encoded != last_payload:
                    yield f"data: {encoded}\n\n"
                    last_payload = encoded
                    ticks_since_send = 0
                else:
                    ticks_since_send += 1
                    if ticks_since_send >= 18:
                        yield ": keepalive\n\n"
                        ticks_since_send = 0
                await asyncio.sleep(1.2)
        except asyncio.CancelledError:
            return

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@app.get("/favicon.ico")
def serve_favicon() -> FileResponse:
    ico = STATIC_DIR / "favicon.ico"
    if not ico.exists():
        raise HTTPException(status_code=404, detail="Favicon not found.")
    return FileResponse(str(ico), media_type="image/x-icon")


def _get_lan_ip() -> str:
    """Return the machine's primary LAN IPv4 address (best-effort, no traffic sent)."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except Exception:
        return "127.0.0.1"


@app.get("/api/health")
def health_check() -> dict[str, Any]:
    system_ffmpeg = shutil.which("ffmpeg")
    ffmpeg_path = get_ffmpeg_path()
    source = "system" if system_ffmpeg else ("bundled" if ffmpeg_path else "missing")
    with _settings_lock:
        clean_titles = bool(_settings.get("clean_titles", True))
    port = int(os.environ.get("PORT", "8000"))
    lan_ip = _get_lan_ip()
    return {
        "status": "ok",
        "ffmpeg": bool(ffmpeg_path),
        "ffmpeg_source": source,
        "ytdlp_version": _installed_ytdlp_version(),
        "downloads_dir": str(_get_output_dir()),
        "clean_titles": clean_titles,
        "lan_url": f"http://{lan_ip}:{port}",
    }


def _archive_count() -> int:
    archive = _get_output_dir() / ARCHIVE_FILENAME
    if not archive.exists():
        return 0
    try:
        return sum(1 for line in archive.read_text(encoding="utf-8").splitlines() if line.strip())
    except Exception:
        return 0


@app.get("/api/settings")
def get_settings() -> dict[str, Any]:
    with _settings_lock:
        has_key = bool(str(_settings.get("ai_api_key") or "").strip() or os.environ.get("GEMINI_API_KEY", "").strip())
        return {
            "output_dir": str(_get_output_dir()),
            "default_dir": str(DEFAULT_DOWNLOADS_DIR),
            "backup_dir": str(_get_backup_dir()),
            "default_backup_dir": str(DEFAULT_BACKUP_DIR),
            "clean_titles": bool(_settings.get("clean_titles", True)),
            "dvd_safe_names": bool(_settings.get("dvd_safe_names", False)),
            "sponsorblock_music": bool(_settings.get("sponsorblock_music", False)),
            "sponsorblock_available": has_ffprobe(),
            "normalize_audio": bool(_settings.get("normalize_audio", False)),
            "skip_duplicates": bool(_settings.get("skip_duplicates", True)),
            "cookies_browser": str(_settings.get("cookies_browser", "")),
            "archive_count": _archive_count(),
            "ai_provider": str(_settings.get("ai_provider", "gemini")),
            "ai_has_key": has_key,
            "ai_model": str(_settings.get("ai_model", "gemini-2.5-flash")),
            "ai_ollama_url": str(_settings.get("ai_ollama_url", "http://127.0.0.1:11434")),
        }


@app.post("/api/settings")
def update_settings(payload: SettingsRequest) -> dict[str, Any]:
    with _settings_lock:
        if payload.output_dir is not None:
            raw = payload.output_dir.strip()
            target = DEFAULT_DOWNLOADS_DIR if not raw else Path(raw).expanduser().resolve()
            try:
                target.mkdir(parents=True, exist_ok=True)
            except Exception as exc:
                raise HTTPException(
                    status_code=400, detail=f"Cannot use folder '{raw}': {exc}"
                ) from exc
            _settings["output_dir"] = str(target)

        if payload.backup_dir is not None:
            raw_b = payload.backup_dir.strip()
            b_target = DEFAULT_BACKUP_DIR if not raw_b else Path(raw_b).expanduser().resolve()
            try:
                b_target.mkdir(parents=True, exist_ok=True)
            except Exception as exc:
                raise HTTPException(
                    status_code=400, detail=f"Cannot use backup folder '{raw_b}': {exc}"
                ) from exc
            _settings["backup_dir"] = str(b_target)

        for key in (
            "clean_titles",
            "dvd_safe_names",
            "sponsorblock_music",
            "normalize_audio",
            "skip_duplicates",
        ):
            val = getattr(payload, key)
            if val is not None:
                _settings[key] = bool(val)

        if payload.cookies_browser is not None:
            b = payload.cookies_browser.strip().lower()
            if b not in ALLOWED_COOKIE_BROWSERS:
                raise HTTPException(status_code=400, detail="Unsupported browser for cookies.")
            _settings["cookies_browser"] = b

        if payload.ai_provider is not None:
            p = payload.ai_provider.strip().lower()
            if p not in ("gemini", "ollama"):
                raise HTTPException(status_code=400, detail="Unsupported AI provider.")
            _settings["ai_provider"] = p

        if payload.ai_api_key is not None and payload.ai_api_key.strip() != "":
            _settings["ai_api_key"] = payload.ai_api_key.strip()

        if payload.ai_model is not None and payload.ai_model.strip() != "":
            _settings["ai_model"] = payload.ai_model.strip()

        if payload.ai_ollama_url is not None and payload.ai_ollama_url.strip() != "":
            _settings["ai_ollama_url"] = payload.ai_ollama_url.strip()

        global _settings_rev, _settings_file_mtime
        _save_settings(_settings)
        try:
            _settings_file_mtime = SETTINGS_FILE.stat().st_mtime_ns
        except OSError:
            pass
        _settings_rev += 1
        return get_settings()


@app.post("/api/ai/run")
def run_ai_dj(payload: AiRunRequest) -> dict[str, Any]:
    with _settings_lock:
        provider = str(_settings.get("ai_provider", "gemini"))
        api_key = str(_settings.get("ai_api_key", ""))
        model = str(_settings.get("ai_model", "gemini-2.5-flash"))
        ollama_url = str(_settings.get("ai_ollama_url", "http://127.0.0.1:11434"))
        cookies_browser = str(_settings.get("cookies_browser", ""))
        clean_titles = bool(_settings.get("clean_titles", True))
        dvd_safe_names = bool(_settings.get("dvd_safe_names", False))
        sponsorblock_music = bool(_settings.get("sponsorblock_music", False))
        normalize_audio = bool(_settings.get("normalize_audio", False))
        skip_duplicates = bool(_settings.get("skip_duplicates", True))

    out_dir = _get_output_dir()
    bitrate = payload.bitrate if payload.bitrate in ALLOWED_BITRATES else "320"
    fmt = payload.audio_format.lower() if payload.audio_format.lower() in ALLOWED_FORMATS else "mp3"

    def _enqueue_one(url: str) -> dict[str, Any]:
        with _jobs_lock:
            job_id = uuid.uuid4().hex[:12]
            job = ConversionJob(
                job_id=job_id,
                url=url,
                bitrate=bitrate,
                audio_format=fmt,
                embed_metadata=payload.embed_metadata,
                embed_thumbnail=payload.embed_thumbnail,
                clean_titles=clean_titles,
                dvd_safe_names=dvd_safe_names,
                sponsorblock_music=sponsorblock_music,
                normalize_audio=normalize_audio,
                skip_duplicates=skip_duplicates,
                cookies_browser=cookies_browser,
                allow_playlist=False,
                output_dir=str(out_dir),
            )
            _jobs[job_id] = job
            _job_order.append(job_id)
            _work_queue.put(job_id)
            _bump_queue_version()
            return job.snapshot()

    try:
        return run_ai_agent(
            prompt=payload.prompt,
            provider=provider,
            api_key=api_key,
            model=model,
            ollama_url=ollama_url,
            output_dir=out_dir,
            enqueue_fn=_enqueue_one,
            cookies_browser=cookies_browser,
            dvd_safe_names=dvd_safe_names,
            history=payload.history,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/clear-archive")
def clear_archive() -> dict[str, int]:
    global _settings_rev
    archive = _get_output_dir() / ARCHIVE_FILENAME
    count = _archive_count()
    if archive.exists():
        archive.unlink()
    _settings_rev += 1
    return {"cleared": count}


@app.post("/api/backup")
def backup_library_to_c() -> dict[str, Any]:
    """Copy all valid new/changed audio files (including subfolders) to the configured backup folder."""
    out_dir = _get_output_dir().resolve()
    backup_dir = _get_backup_dir().resolve()
    if out_dir == backup_dir:
        raise HTTPException(status_code=400, detail="Save folder and backup folder cannot be the same.")

    backup_dir.mkdir(parents=True, exist_ok=True)
    copied_count = 0
    skipped_count = 0
    copied_bytes = 0

    for src in _iter_audio_files(out_dir):
        if src.resolve().is_relative_to(backup_dir):
            continue
        if not is_valid_audio_file(src):
            continue
        rel = src.relative_to(out_dir)
        dest = backup_dir / rel
        src_size = src.stat().st_size
        if dest.exists() and dest.stat().st_size == src_size:
            skipped_count += 1
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dest)
        copied_count += 1
        copied_bytes += src_size

    return {
        "copied_count": copied_count,
        "skipped_count": skipped_count,
        "copied_bytes": copied_bytes,
        "backup_dir": str(backup_dir),
    }


@app.post("/api/shutdown")
def shutdown_server() -> dict[str, str]:
    def _exit_soon() -> None:
        time.sleep(0.35)
        os._exit(0)

    threading.Thread(target=_exit_soon, daemon=True).start()
    return {"status": "shutting_down"}


@app.post("/api/pick-folder")
def pick_folder(target: str = Query(default="output")) -> dict[str, str]:
    """Open a native OS folder picker dialog and return the chosen directory."""
    initial = str(_get_backup_dir()) if target == "backup" else str(_get_output_dir())
    dialog_title = (
        "Choose Backup Folder for Sonivex Local"
        if target == "backup"
        else "Choose Save Folder for Sonivex Local"
    )
    try:
        if sys.platform == "win32":
            escaped = initial.replace("'", "''")
            ps_script = (
                "Add-Type -AssemblyName System.Windows.Forms; "
                "$owner = New-Object System.Windows.Forms.Form; "
                "$owner.TopMost = $true; "
                "$owner.StartPosition = 'CenterScreen'; "
                "$dlg = New-Object System.Windows.Forms.FolderBrowserDialog; "
                f"$dlg.Description = '{dialog_title}'; "
                "$dlg.ShowNewFolderButton = $true; "
                f"if (Test-Path -LiteralPath '{escaped}') {{ $dlg.SelectedPath = '{escaped}' }}; "
                "if ($dlg.ShowDialog($owner) -eq [System.Windows.Forms.DialogResult]::OK) { "
                "  [Console]::OutputEncoding = [System.Text.Encoding]::UTF8; "
                "  Write-Output $dlg.SelectedPath "
                "}; "
                "$owner.Dispose()"
            )
            creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
            proc = subprocess.run(
                ["powershell", "-NoProfile", "-STA", "-Command", ps_script],
                capture_output=True,
                text=True,
                encoding="utf-8",
                timeout=120,
                creationflags=creationflags,
            )
        else:
            py_script = (
                "import tkinter as tk; from tkinter import filedialog; "
                "root = tk.Tk(); root.withdraw(); root.attributes('-topmost', True); "
                f"path = filedialog.askdirectory(initialdir={initial!r}, title='Choose Save Folder'); "
                "print(path or '')"
            )
            proc = subprocess.run(
                [sys.executable, "-c", py_script],
                capture_output=True,
                text=True,
                timeout=120,
            )

        if proc.returncode != 0:
            err = (proc.stderr or "Folder picker exited with an error.").strip()
            raise HTTPException(status_code=500, detail=err)

        chosen = (proc.stdout or "").strip()
        return {"output_dir": chosen}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Folder picker failed: {exc}") from exc


@app.get("/api/search")
def search_endpoint(
    q: str = Query(min_length=1, max_length=200),
    limit: int = Query(default=5, ge=1, le=8),
) -> dict[str, Any]:
    with _settings_lock:
        browser = str(_settings.get("cookies_browser", ""))
    try:
        results = search_youtube(q, limit=limit, cookies_browser=browser)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Search failed: {exc}") from exc
    return {"query": q, "results": results}


_stream_cache: dict[str, tuple[float, dict[str, Any]]] = {}
_stream_cache_lock = threading.Lock()


@app.get("/api/preview")
def preview_endpoint(url: str = Query(min_length=5)) -> dict[str, Any]:
    if not is_valid_youtube_url(url):
        raise HTTPException(status_code=400, detail="Enter a valid YouTube URL.")
    with _settings_lock:
        browser = str(_settings.get("cookies_browser", ""))
    try:
        return preview_youtube_url(url, cookies_browser=browser)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.api_route("/api/stream", methods=["GET", "HEAD"])
def stream_preview(request: Request, url: str = Query(min_length=5)) -> StreamingResponse:
    """Proxy a YouTube audio stream with Range support for instant search-result preview."""
    if not is_valid_youtube_url(url):
        raise HTTPException(status_code=400, detail="Enter a valid YouTube URL.")

    now = time.monotonic()
    cached: dict[str, Any] | None = None
    with _stream_cache_lock:
        entry = _stream_cache.get(url)
        if entry and (now - entry[0]) < 600:
            cached = entry[1]

    if cached is None:
        with _settings_lock:
            browser = str(_settings.get("cookies_browser", ""))
        try:
            cached = get_audio_stream_info(url, cookies_browser=browser)
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Preview unavailable: {exc}") from exc
        with _stream_cache_lock:
            _stream_cache[url] = (now, cached)
            if len(_stream_cache) > 30:
                oldest = min(_stream_cache.items(), key=lambda kv: kv[1][0])[0]
                _stream_cache.pop(oldest, None)

    req_headers = dict(cached.get("headers") or {})
    range_hdr = request.headers.get("range")
    if range_hdr:
        req_headers["Range"] = range_hdr

    upstream_req = urllib.request.Request(
        cached["stream_url"],
        headers=req_headers,
        method=request.method,
    )
    try:
        upstream = urllib.request.urlopen(upstream_req, timeout=15)
    except urllib.error.HTTPError as exc:
        # Invalidate cache if YouTube link expired
        with _stream_cache_lock:
            _stream_cache.pop(url, None)
        raise HTTPException(status_code=exc.code, detail="Upstream audio stream error.") from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Could not stream preview: {exc}") from exc

    resp_headers: dict[str, str] = {"Accept-Ranges": "bytes"}
    for hdr in ("Content-Length", "Content-Range"):
        val = upstream.headers.get(hdr)
        if val:
            resp_headers[hdr] = val
    content_type = upstream.headers.get("Content-Type") or cached.get("mime_type") or "audio/mp4"

    def _iter_chunks():
        try:
            if request.method == "HEAD":
                return
            while True:
                chunk = upstream.read(65536)
                if not chunk:
                    break
                yield chunk
        finally:
            upstream.close()

    return StreamingResponse(
        _iter_chunks(),
        status_code=upstream.status,
        media_type=content_type,
        headers=resp_headers,
    )


@app.post("/api/update-ytdlp")
def update_ytdlp() -> dict[str, Any]:
    if not _update_lock.acquire(blocking=False):
        raise HTTPException(status_code=409, detail="yt-dlp update is already in progress.")
    try:
        before = _installed_ytdlp_version()
        proc = subprocess.run(
            [sys.executable, "-m", "pip", "install", "--upgrade", "yt-dlp"],
            capture_output=True,
            text=True,
            timeout=120,
        )
        if proc.returncode != 0:
            err = (proc.stderr or proc.stdout or "pip upgrade failed").strip().splitlines()
            raise HTTPException(
                status_code=500,
                detail=err[-1] if err else "Failed to update yt-dlp.",
            )
        after = _installed_ytdlp_version()
        updated = before != after
        return {
            "status": "updated" if updated else "up_to_date",
            "before": before,
            "after": after,
            "restart_recommended": updated,
        }
    except subprocess.TimeoutExpired as exc:
        raise HTTPException(status_code=504, detail="Update timed out.") from exc
    finally:
        _update_lock.release()


@app.post("/api/convert")
def enqueue_conversion(payload: ConvertRequest) -> dict[str, Any]:
    raw_urls: list[str] = []
    if payload.urls:
        raw_urls.extend(payload.urls)
    elif payload.url:
        raw_urls.append(payload.url)

    cleaned_urls = [u.strip() for u in raw_urls if u and u.strip()]
    if not cleaned_urls:
        raise HTTPException(status_code=400, detail="Enter a YouTube URL.")

    invalid = [u for u in cleaned_urls if not is_valid_youtube_url(u)]
    if invalid:
        raise HTTPException(
            status_code=400,
            detail="Enter a valid YouTube video or playlist URL.",
        )

    try:
        start_sec = parse_timestamp(payload.start_time)
        end_sec = parse_timestamp(payload.end_time)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    if start_sec is not None and end_sec is not None and end_sec <= start_sec:
        raise HTTPException(status_code=400, detail="End time must be greater than start time.")

    bitrate = payload.bitrate if payload.bitrate in ALLOWED_BITRATES else "320"
    fmt = payload.audio_format.lower() if payload.audio_format.lower() in ALLOWED_FORMATS else "mp3"
    output_dir = str(_get_output_dir())
    with _settings_lock:
        clean_titles = (
            bool(_settings.get("clean_titles", True))
            if payload.clean_titles is None
            else bool(payload.clean_titles)
        )
        dvd_safe_names = (
            bool(_settings.get("dvd_safe_names", False))
            if payload.dvd_safe_names is None
            else bool(payload.dvd_safe_names)
        )
        sponsorblock_music = (
            bool(_settings.get("sponsorblock_music", False))
            if payload.sponsorblock_music is None
            else bool(payload.sponsorblock_music)
        )
        normalize_audio = (
            bool(_settings.get("normalize_audio", False))
            if payload.normalize_audio is None
            else bool(payload.normalize_audio)
        )
        skip_duplicates = (
            bool(_settings.get("skip_duplicates", True))
            if payload.skip_duplicates is None
            else bool(payload.skip_duplicates)
        )
        cookies_browser = str(_settings.get("cookies_browser", ""))

    created: list[dict[str, Any]] = []
    with _jobs_lock:
        for url in cleaned_urls:
            job_id = uuid.uuid4().hex[:12]
            job = ConversionJob(
                job_id=job_id,
                url=url,
                bitrate=bitrate,
                audio_format=fmt,
                embed_metadata=payload.embed_metadata,
                embed_thumbnail=payload.embed_thumbnail,
                clean_titles=clean_titles,
                dvd_safe_names=dvd_safe_names,
                sponsorblock_music=sponsorblock_music,
                normalize_audio=normalize_audio,
                skip_duplicates=skip_duplicates,
                cookies_browser=cookies_browser,
                allow_playlist=payload.allow_playlist,
                output_dir=output_dir,
                start_time=(payload.start_time or "").strip() or None,
                end_time=(payload.end_time or "").strip() or None,
            )
            _jobs[job_id] = job
            _job_order.append(job_id)
            _work_queue.put(job_id)
            created.append(job.snapshot())

        if len(_job_order) > 40:
            removable = [
                jid
                for jid in _job_order
                if jid in _jobs and _jobs[jid].status in ("completed", "error", "cancelled")
            ]
            for old_id in removable[: max(0, len(_job_order) - 40)]:
                _jobs.pop(old_id, None)
                if old_id in _job_order:
                    _job_order.remove(old_id)

        _bump_queue_version()

    return {"jobs": created, "job_id": created[0]["job_id"]}


@app.get("/api/queue")
def get_queue() -> dict[str, Any]:
    return _queue_snapshot()


@app.get("/api/queue/events")
async def stream_queue_events() -> StreamingResponse:
    async def event_generator():
        last_version = -1
        last_ping = time.monotonic()
        while True:
            if _queue_version != last_version:
                last_version = _queue_version
                last_ping = time.monotonic()
                yield f"data: {json.dumps(_queue_snapshot())}\n\n"
            elif time.monotonic() - last_ping >= 10.0:
                last_ping = time.monotonic()
                yield ": ping\n\n"
            await asyncio.sleep(0.15)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@app.post("/api/jobs/{job_id}/cancel")
def cancel_job(job_id: str) -> dict[str, str]:
    with _jobs_lock:
        job = _jobs.get(job_id)
        if not job:
            raise HTTPException(status_code=404, detail="Conversion job not found.")
        job.cancel_event.set()
        if job.status == "queued":
            job.status = "cancelled"
            job.stage = "cancelled"
            job.error = "Cancelled."
            job.updated_at = time.time()
            _bump_queue_version()
    return {"status": "cancelling"}


@app.post("/api/jobs/{job_id}/retry")
def retry_job(job_id: str, force: bool = Query(default=False)) -> dict[str, Any]:
    with _jobs_lock:
        old = _jobs.get(job_id)
        if not old:
            raise HTTPException(status_code=404, detail="Job not found.")
        new_id = uuid.uuid4().hex[:12]
        new_job = ConversionJob(
            job_id=new_id,
            url=old.url,
            bitrate=old.bitrate,
            audio_format=old.audio_format,
            embed_metadata=old.embed_metadata,
            embed_thumbnail=old.embed_thumbnail,
            clean_titles=old.clean_titles,
            dvd_safe_names=old.dvd_safe_names,
            sponsorblock_music=old.sponsorblock_music,
            normalize_audio=old.normalize_audio,
            skip_duplicates=False if force else old.skip_duplicates,
            cookies_browser=old.cookies_browser,
            allow_playlist=old.allow_playlist,
            output_dir=str(_get_output_dir()),
            start_time=old.start_time,
            end_time=old.end_time,
            title=old.title,
            thumbnail=old.thumbnail,
        )
        _jobs[new_id] = new_job
        _job_order.append(new_id)
        # Remove the failed/cancelled/skipped card once retried
        if old.status in ("error", "cancelled", "skipped"):
            _jobs.pop(job_id, None)
            if job_id in _job_order:
                _job_order.remove(job_id)
        _work_queue.put(new_id)
        _bump_queue_version()
        return new_job.snapshot()


@app.delete("/api/jobs/{job_id}")
def remove_job(job_id: str) -> dict[str, str]:
    with _jobs_lock:
        job = _jobs.get(job_id)
        if not job:
            raise HTTPException(status_code=404, detail="Job not found.")
        if job.status in ("queued", "running"):
            raise HTTPException(status_code=400, detail="Cancel the active job first.")
        _jobs.pop(job_id, None)
        if job_id in _job_order:
            _job_order.remove(job_id)
        _bump_queue_version()
    return {"removed": job_id}


@app.post("/api/queue/clear")
def clear_finished_jobs() -> dict[str, int]:
    removed = 0
    with _jobs_lock:
        keep: list[str] = []
        for jid in _job_order:
            job = _jobs.get(jid)
            if job and job.status in ("queued", "running"):
                keep.append(jid)
            else:
                _jobs.pop(jid, None)
                removed += 1
        _job_order[:] = keep
        _bump_queue_version()
    return {"removed": removed}


@app.get("/api/files")
def list_files() -> dict[str, Any]:
    out_dir = _get_output_dir().resolve()
    files: list[dict[str, Any]] = []
    folders_set: set[str] = set()
    corrupted_count = 0

    for path in _iter_audio_files(out_dir):
        stat = path.stat()
        corrupted = not is_valid_audio_file(path)
        if corrupted:
            corrupted_count += 1
            duration, bitrate, has_cover = 0.0, 0, False
        else:
            duration, bitrate, has_cover = _read_audio_info(path)
        rel_posix = path.relative_to(out_dir).as_posix()
        folder = path.parent.relative_to(out_dir).as_posix() if path.parent != out_dir else ""
        if folder:
            folders_set.add(folder)
        ext = path.suffix.lower().lstrip(".")
        encoded_rel = quote(rel_posix, safe="/")
        files.append(
            {
                "filename": rel_posix,
                "basename": path.name,
                "folder": folder,
                "title": path.stem,
                "format": ext,
                "corrupted": corrupted,
                "size_bytes": stat.st_size,
                "modified_at": stat.st_mtime,
                "duration": round(duration, 1),
                "bitrate": bitrate,
                "cover_url": "" if corrupted else f"/api/cover/{encoded_rel}",
                "url": f"/api/files/{encoded_rel}",
                "download_url": f"/api/files/{encoded_rel}?download=1",
            }
        )

    disk_free_bytes = 0
    disk_total_bytes = 0
    try:
        usage = shutil.disk_usage(out_dir)
        disk_free_bytes = usage.free
        disk_total_bytes = usage.total
    except OSError:
        pass
    return {
        "files": files,
        "folders": sorted(folders_set, key=str.lower),
        "corrupted_count": corrupted_count,
        "downloads_dir": str(out_dir),
        "drive_label": out_dir.drive or str(out_dir),
        "disk_free_bytes": disk_free_bytes,
        "disk_total_bytes": disk_total_bytes,
    }


@app.get("/api/files-zip")
def download_files_zip(q: str = Query(default=""), folder: str = Query(default="")) -> StreamingResponse:
    out_dir = _get_output_dir().resolve()
    filter_text = q.strip().lower()
    folder_filter = folder.strip()
    audio_files = _iter_audio_files(out_dir)
    if folder_filter == "__root__":
        audio_files = [p for p in audio_files if p.parent == out_dir]
    elif folder_filter:
        audio_files = [
            p for p in audio_files
            if p.parent != out_dir and p.parent.relative_to(out_dir).as_posix() == folder_filter
        ]
    if filter_text:
        audio_files = [p for p in audio_files if filter_text in p.relative_to(out_dir).as_posix().lower()]
    if not audio_files:
        raise HTTPException(status_code=404, detail="No matching audio files to zip.")

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, mode="w", compression=zipfile.ZIP_STORED) as zf:
        for path in audio_files:
            zf.write(path, arcname=path.relative_to(out_dir).as_posix())
    buf.seek(0)

    return StreamingResponse(
        buf,
        media_type="application/zip",
        headers={"Content-Disposition": 'attachment; filename="sonivex-audio.zip"'},
    )


@app.post("/api/files/delete-corrupted")
def delete_all_corrupted() -> dict[str, Any]:
    out_dir = _get_output_dir().resolve()
    deleted_count = 0
    freed_bytes = 0
    for path in _iter_audio_files(out_dir):
        if not is_valid_audio_file(path):
            size = path.stat().st_size
            try:
                path.unlink()
                deleted_count += 1
                freed_bytes += size
            except OSError:
                pass
    return {"deleted_count": deleted_count, "freed_bytes": freed_bytes}


_reencode_lock = threading.Lock()
_reencode_cancel = threading.Event()
_reencode_state: dict[str, Any] = {
    "running": False,
    "cancelled": False,
    "total": 0,
    "done": 0,
    "skipped": 0,
    "failed": 0,
    "current": "",
}


@app.get("/api/usb/drives")
def get_usb_drives() -> dict[str, Any]:
    return {"drives": list_removable_drives()}


@app.get("/api/usb/diff")
def usb_sync_diff(
    drive_path: str = Query(..., min_length=1),
    subfolder: str = Query(default="Sonivex Music"),
    dvd_safe: bool = Query(default=True),
) -> dict[str, Any]:
    try:
        return preview_usb_sync(
            source_dir=_get_output_dir(),
            drive_path=drive_path,
            subfolder=subfolder,
            dvd_safe=dvd_safe,
            exclude_dir=_get_backup_dir(),
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"USB diff failed: {exc}") from exc


class BulkFilesRequest(BaseModel):
    filenames: list[str] = Field(default_factory=list)


class BulkMoveRequest(BaseModel):
    filenames: list[str] = Field(default_factory=list)
    target_folder: str = ""


def _cleanup_sidecar_cover(out_dir: Path, stem: str) -> None:
    """Remove cached sidecar cover files when no remaining audio track uses this stem."""
    if not stem:
        return
    try:
        still_used = any(p.stem == stem for p in _iter_audio_files(out_dir))
        if still_used:
            return
        covers_dir = out_dir / ".sonivex_covers"
        for ext in (".jpg", ".none"):
            target = covers_dir / f"{stem}{ext}"
            if target.exists():
                target.unlink()
        lyrics_file = out_dir / ".sonivex_lyrics" / f"{stem}.json"
        if lyrics_file.exists():
            lyrics_file.unlink()
    except OSError:
        pass


@app.post("/api/files/bulk-delete")
def bulk_delete_files(payload: BulkFilesRequest) -> dict[str, Any]:
    global _settings_rev
    out_dir = _get_output_dir().resolve()
    deleted = 0
    failed = 0
    for name in payload.filenames:
        try:
            path = _resolve_download_file(name)
            rel = path.relative_to(out_dir).as_posix()
            stem = path.stem
            path.unlink()
            remove_file_from_archive(out_dir, rel)
            _cleanup_sidecar_cover(out_dir, stem)
            deleted += 1
        except Exception:
            failed += 1
    if deleted > 0:
        _settings_rev += 1
    return {"deleted": deleted, "failed": failed}


@app.post("/api/files/bulk-move")
def bulk_move_files(payload: BulkMoveRequest) -> dict[str, Any]:
    out_dir = _get_output_dir().resolve()
    raw_folder = payload.target_folder.strip().strip("/\\")
    if raw_folder:
        clean_parts = [
            _INVALID_NAME_CHARS.sub("", part).strip(" .")
            for part in re.split(r"[/\\]+", raw_folder)
            if part.strip() not in ("", ".", "..")
        ]
        clean_parts = [p for p in clean_parts if p]
        if not clean_parts:
            raise HTTPException(status_code=400, detail="Enter a valid folder name.")
        dest_dir = out_dir.joinpath(*clean_parts)
    else:
        dest_dir = out_dir

    dest_dir.mkdir(parents=True, exist_ok=True)
    moved = 0
    skipped = 0
    for name in payload.filenames:
        try:
            src = _resolve_download_file(name)
            target = dest_dir / src.name
            if target.resolve() == src.resolve() or target.exists():
                skipped += 1
                continue
            old_rel = src.relative_to(out_dir).as_posix()
            src.rename(target)
            update_archive_mapping(out_dir, old_rel, target.relative_to(out_dir).as_posix())
            moved += 1
        except Exception:
            skipped += 1
    rel_folder = "" if dest_dir.resolve() == out_dir else dest_dir.resolve().relative_to(out_dir).as_posix()
    return {"moved": moved, "skipped": skipped, "folder": rel_folder}


@app.post("/api/files/zip-selected")
def zip_selected_files(payload: BulkFilesRequest) -> StreamingResponse:
    resolved: list[tuple[Path, str]] = []
    out_dir = _get_output_dir().resolve()
    for name in payload.filenames:
        try:
            p = _resolve_download_file(name)
            rel = p.relative_to(out_dir).as_posix()
            resolved.append((p, rel))
        except Exception:
            continue
    if not resolved:
        raise HTTPException(status_code=404, detail="No valid selected audio files found.")

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_STORED) as zf:
        for path, arcname in resolved:
            zf.write(path, arcname=arcname)
    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type="application/zip",
        headers={"Content-Disposition": 'attachment; filename="sonivex-selected.zip"'},
    )


@app.post("/api/usb/sync")
def usb_sync(payload: UsbSyncRequest) -> dict[str, Any]:
    try:
        return sync_library_to_usb(
            source_dir=_get_output_dir(),
            drive_path=payload.drive_path,
            subfolder=payload.subfolder,
            dvd_safe=payload.dvd_safe,
            exclude_dir=_get_backup_dir(),
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"USB sync failed: {exc}") from exc


@app.post("/api/usb/eject")
def usb_eject(payload: UsbEjectRequest) -> dict[str, Any]:
    try:
        return eject_removable_drive(payload.drive_path)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"USB eject failed: {exc}") from exc


@app.get("/api/files/reencode/status")
def get_reencode_status() -> dict[str, Any]:
    with _reencode_lock:
        return dict(_reencode_state)


@app.post("/api/files/reencode/cancel")
def cancel_batch_reencode() -> dict[str, Any]:
    _reencode_cancel.set()
    return get_reencode_status()


@app.post("/api/files/reencode")
def start_batch_reencode(payload: ReencodeRequest) -> dict[str, Any]:
    with _reencode_lock:
        if _reencode_state["running"]:
            raise HTTPException(status_code=409, detail="Batch re-encode is already running.")

    out_dir = _get_output_dir().resolve()
    backup_dir = _get_backup_dir().resolve()
    all_valid = [
        p
        for p in _iter_audio_files(out_dir)
        if not p.resolve().is_relative_to(backup_dir) and is_valid_audio_file(p)
    ]
    if not all_valid:
        raise HTTPException(status_code=400, detail="No valid audio files found to re-encode.")

    norm_set = load_normalized_set(out_dir)
    targets = [p for p in all_valid if not is_file_normalized(p, out_dir, norm_set)]
    skipped_count = len(all_valid) - len(targets)

    if not targets:
        with _reencode_lock:
            _reencode_state.update(
                {
                    "running": False,
                    "cancelled": False,
                    "total": 0,
                    "done": 0,
                    "skipped": skipped_count,
                    "failed": 0,
                    "current": "",
                }
            )
        return {**get_reencode_status(), "already_normalized": True}

    bitrate = payload.bitrate if payload.bitrate in ALLOWED_BITRATES else "320"
    normalize = bool(payload.normalize)
    dvd_safe = bool(payload.dvd_safe_names)

    _reencode_cancel.clear()
    with _reencode_lock:
        _reencode_state.update(
            {
                "running": True,
                "cancelled": False,
                "total": len(targets),
                "done": 0,
                "skipped": skipped_count,
                "failed": 0,
                "current": targets[0].name,
            }
        )

    def _worker() -> None:
        for p in targets:
            if _reencode_cancel.is_set():
                with _reencode_lock:
                    _reencode_state["cancelled"] = True
                break
            with _reencode_lock:
                _reencode_state["current"] = p.name
            try:
                out_p = reencode_audio_file(p, bitrate=bitrate, normalize=normalize, dvd_safe_name=dvd_safe)
                record_normalized_file(out_p, out_dir)
                with _reencode_lock:
                    _reencode_state["done"] += 1
            except Exception:
                with _reencode_lock:
                    _reencode_state["failed"] += 1
        with _reencode_lock:
            _reencode_state["running"] = False
            _reencode_state["current"] = ""

    threading.Thread(target=_worker, daemon=True).start()
    return get_reencode_status()


_cover_fetch_lock = threading.Lock()


def _resolve_or_fetch_cover(path: Path) -> tuple[bytes, str] | None:
    """Return cover art from embedded tags, sidecar .sonivex_covers/, or one-time YouTube lookup."""
    art = _extract_cover_art(path)
    if art:
        return art

    out_dir = _get_output_dir().resolve()
    covers_dir = out_dir / ".sonivex_covers"
    cached_jpg = covers_dir / f"{path.stem}.jpg"
    none_marker = covers_dir / f"{path.stem}.none"

    if cached_jpg.exists() and cached_jpg.stat().st_size > 0:
        return cached_jpg.read_bytes(), "image/jpeg"
    if none_marker.exists():
        return None

    with _cover_fetch_lock:
        if cached_jpg.exists() and cached_jpg.stat().st_size > 0:
            return cached_jpg.read_bytes(), "image/jpeg"
        if none_marker.exists():
            return None
        try:
            covers_dir.mkdir(parents=True, exist_ok=True)
            with _settings_lock:
                browser = str(_settings.get("cookies_browser", ""))
            hits = search_youtube(path.stem, limit=1, cookies_browser=browser)
            thumb_url = (hits[0].get("thumbnail") or "") if hits else ""
            if thumb_url:
                req = urllib.request.Request(thumb_url, headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=8) as resp:
                    data = resp.read()
                if data and len(data) > 512:
                    cached_jpg.write_bytes(data)
                    return data, "image/jpeg"
            none_marker.write_text("", encoding="utf-8")
        except Exception:
            pass
    return None


_LRC_LINE_RE = re.compile(r"\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]")
_lyrics_fetch_lock = threading.Lock()


def _parse_lrc(lrc_text: str) -> list[dict[str, Any]]:
    """Parse LRC time-synced lyrics into sorted [{time, text}] entries."""
    parsed: list[dict[str, Any]] = []
    for raw_line in (lrc_text or "").splitlines():
        matches = list(_LRC_LINE_RE.finditer(raw_line))
        if not matches:
            continue
        text = _LRC_LINE_RE.sub("", raw_line).strip()
        for m in matches:
            mins = int(m.group(1))
            secs = int(m.group(2))
            frac_str = m.group(3) or "0"
            frac = int(frac_str) / (1000.0 if len(frac_str) == 3 else 100.0 if len(frac_str) == 2 else 10.0)
            ts = round(mins * 60.0 + secs + frac, 2)
            parsed.append({"time": ts, "text": text})
    parsed.sort(key=lambda item: item["time"])
    return parsed


def _split_artist_title(stem: str) -> tuple[str, str]:
    cleaned = re.sub(
        r"\s*\([^)]*(?:official|lyric|audio|video|4k|hd|remaster)[^)]*\)",
        "",
        stem,
        flags=re.IGNORECASE,
    ).strip()
    if " - " in cleaned:
        artist, track = cleaned.split(" - ", 1)
        return artist.strip(), track.strip()
    return "", cleaned.strip()


def _lrclib_json(endpoint: str, params: dict[str, Any]) -> Any:
    url = f"https://lrclib.net/api/{endpoint}?{urlencode(params)}"
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "SonivexLocal/1.2 (https://github.com/jomadlcrz)",
            "Accept": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=8) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _fetch_lyrics_for_file(path: Path, force_refresh: bool = False) -> dict[str, Any]:
    out_dir = _get_output_dir().resolve()
    lyrics_dir = out_dir / ".sonivex_lyrics"
    cache_file = lyrics_dir / f"{path.stem}.json"

    aligner_ready = is_aligner_available()
    if not force_refresh and cache_file.exists():
        try:
            cached = json.loads(cache_file.read_text(encoding="utf-8"))
            if "synced" in cached and (not aligner_ready or cached.get("aligned")):
                return cached
        except Exception:
            pass

    artist, title = _split_artist_title(path.stem)
    duration = 0
    try:
        meta = _read_audio_meta(path)
        duration = int(round(meta.get("duration") or 0))
    except Exception:
        pass

    result: dict[str, Any] = {
        "found": False,
        "synced": False,
        "aligned": False,
        "lines": [],
        "plain": "",
        "artist": artist,
        "title": title or path.stem,
        "source": "LRCLIB",
    }

    with _lyrics_fetch_lock:
        if not force_refresh and cache_file.exists():
            try:
                cached = json.loads(cache_file.read_text(encoding="utf-8"))
                if "synced" in cached and (not aligner_ready or cached.get("aligned")):
                    return cached
            except Exception:
                pass
        hit: dict[str, Any] | None = None
        network_error = False
        try:
            if artist and title:
                params: dict[str, Any] = {"artist_name": artist, "track_name": title}
                if duration > 0:
                    params["duration"] = duration
                try:
                    hit = _lrclib_json("get", params)
                except urllib.error.HTTPError as exc:
                    if exc.code != 404:
                        raise
            if not hit or not hit.get("syncedLyrics"):
                query = f"{artist} {title}".strip() or path.stem
                candidates = _lrclib_json("search", {"q": query})
                if isinstance(candidates, list) and candidates:
                    def _score(item: dict[str, Any]) -> tuple[int, float]:
                        has_sync = 1 if item.get("syncedLyrics") else 0
                        has_plain = 1 if item.get("plainLyrics") else 0
                        d = float(item.get("duration") or 0)
                        diff = abs(d - duration) if (duration > 0 and d > 0) else 0.0
                        return (has_sync * 2 + has_plain, -diff)

                    best = max(candidates, key=_score)
                    if best.get("syncedLyrics") or (not hit and best.get("plainLyrics")):
                        hit = best
        except Exception:
            network_error = True

        if hit:
            synced_raw = str(hit.get("syncedLyrics") or "").strip()
            plain_raw = str(hit.get("plainLyrics") or "").strip()
            lines = _parse_lrc(synced_raw) if synced_raw else []
            if lines:
                result["found"] = True
                result["synced"] = True
                result["lines"] = lines
                result["plain"] = plain_raw
            elif plain_raw:
                result["found"] = True
                result["synced"] = False
                result["plain"] = plain_raw
            result["artist"] = str(hit.get("artistName") or artist)
            result["title"] = str(hit.get("trackName") or title or path.stem)

        # Run local forced-alignment against the actual MP3 vocal waveform for exact timing
        if aligner_ready:
            try:
                aligned_lines = align_lyrics_to_audio(
                    path,
                    lyric_lines=result["lines"] or None,
                    plain_lyrics=result["plain"],
                )
                if aligned_lines:
                    result["found"] = True
                    result["synced"] = True
                    result["aligned"] = True
                    result["lines"] = aligned_lines
                    result["source"] = "AI Audio-Aligned"
            except Exception:
                pass

        if not network_error or result["aligned"]:
            try:
                lyrics_dir.mkdir(parents=True, exist_ok=True)
                cache_file.write_text(json.dumps(result, ensure_ascii=False), encoding="utf-8")
            except OSError:
                pass

    return result


_stream_lyrics_cache: dict[str, tuple[float, dict[str, Any]]] = {}
_stream_lyrics_lock = threading.Lock()
_stream_align_inflight: set[str] = set()
_YT_ID_RE = re.compile(r"(?:v=|youtu\.be/|shorts/|embed/)([A-Za-z0-9_-]{11})")


def _fetch_sponsorblock_music_offsets(youtube_url: str) -> tuple[float, float]:
    """Return (intro_offset_sec, total_nonmusic_sec) from SponsorBlock music_offtopic segments.

    Instant (~0.2s) and language-agnostic — aligns YouTube music videos with long non-music intros
    (Tagalog, OPM, K-Pop, English, etc.) to match Saved Audio's SponsorBlock-trimmed timing.
    """
    m = _YT_ID_RE.search(youtube_url or "")
    if not m:
        return (0.0, 0.0)
    vid = m.group(1)
    sb_url = f"https://sponsor.ajay.app/api/skipSegments?videoID={vid}&category=music_offtopic"
    try:
        req = urllib.request.Request(sb_url, headers={"User-Agent": "SonivexLocal/1.0"})
        with urllib.request.urlopen(req, timeout=2.5) as resp:
            raw = json.loads(resp.read().decode("utf-8", errors="replace"))
    except Exception:
        return (0.0, 0.0)
    if not isinstance(raw, list):
        return (0.0, 0.0)

    segs: list[tuple[float, float]] = []
    for item in raw:
        if not isinstance(item, dict):
            continue
        seg = item.get("segment")
        if isinstance(seg, list) and len(seg) == 2:
            try:
                s, e = float(seg[0]), float(seg[1])
                if e > s:
                    segs.append((s, e))
            except (TypeError, ValueError):
                continue
    if not segs:
        return (0.0, 0.0)

    segs.sort(key=lambda x: x[0])
    total_nonmusic = sum(e - s for s, e in segs)

    # Walk contiguous leading non-music intro segments starting near 0:00
    intro_end = 0.0
    for s, e in segs:
        if intro_end == 0.0:
            if s <= 5.0:
                intro_end = e
            else:
                break
        elif s <= intro_end + 2.0:
            intro_end = max(intro_end, e)
        else:
            break
    return (round(intro_end, 2), round(total_nonmusic, 2))


def _align_stream_lyrics_bg(cache_key: str, youtube_url: str, base_result: dict[str, Any]) -> None:
    """Background worker: align LRCLIB lyrics to the live YouTube audio stream via FFmpeg + Whisper."""
    try:
        now = time.monotonic()
        cached_stream: dict[str, Any] | None = None
        with _stream_cache_lock:
            entry = _stream_cache.get(youtube_url)
            if entry and (now - entry[0]) < 600:
                cached_stream = entry[1]
        if cached_stream is None:
            with _settings_lock:
                browser = str(_settings.get("cookies_browser", ""))
            cached_stream = get_audio_stream_info(youtube_url, cookies_browser=browser)
            with _stream_cache_lock:
                _stream_cache[youtube_url] = (time.monotonic(), cached_stream)

        stream_url = str(cached_stream.get("stream_url") or "")
        headers = dict(cached_stream.get("headers") or {})
        if not stream_url:
            return

        aligned_lines = align_lyrics_to_audio(
            stream_url,
            lyric_lines=base_result.get("lines") or None,
            plain_lyrics=str(base_result.get("plain") or ""),
            http_headers=headers,
        )
        if aligned_lines:
            updated = dict(base_result)
            updated["found"] = True
            updated["synced"] = True
            updated["aligned"] = True
            updated["aligning"] = False
            updated["lines"] = aligned_lines
            updated["source"] = "LRCLIB + AI"
            with _stream_lyrics_lock:
                _stream_lyrics_cache[cache_key] = (time.monotonic(), updated)
    except Exception:
        pass
    finally:
        with _stream_lyrics_lock:
            _stream_align_inflight.discard(cache_key)
            cur = _stream_lyrics_cache.get(cache_key)
            if cur and cur[1].get("aligning"):
                done_copy = dict(cur[1])
                done_copy["aligning"] = False
                _stream_lyrics_cache[cache_key] = (cur[0], done_copy)


@app.get("/api/lyrics-query")
def get_query_lyrics(
    title: str = Query(..., min_length=1, max_length=250),
    duration: int = Query(default=0, ge=0),
    url: str = Query(default="", max_length=500),
    refresh: int = Query(default=0),
) -> dict[str, Any]:
    """Fetch instant LRCLIB lyrics for a live YouTube preview and run AI stream alignment in the background."""
    clean_q = re.sub(r"^(?:Preview|Clip)\s*:\s*", "", title.strip(), flags=re.IGNORECASE).strip()
    yt_url = url.strip() if (url and is_valid_youtube_url(url.strip())) else ""
    cache_key = f"yt:{yt_url}" if yt_url else f"{clean_q.lower()}|{duration}"
    now = time.monotonic()
    if not refresh:
        with _stream_lyrics_lock:
            cached = _stream_lyrics_cache.get(cache_key)
        if cached and (now - cached[0]) < 1800:
            return cached[1]

    intro_offset, total_nonmusic = _fetch_sponsorblock_music_offsets(yt_url) if yt_url else (0.0, 0.0)
    match_duration = max(0, duration - int(round(total_nonmusic))) if (duration > 0 and total_nonmusic > 0) else duration

    artist, track = _split_artist_title(clean_q)
    result: dict[str, Any] = {
        "found": False,
        "synced": False,
        "aligned": False,
        "aligning": False,
        "lines": [],
        "plain": "",
        "artist": artist,
        "title": track or clean_q,
        "source": "LRCLIB",
    }
    hit: dict[str, Any] | None = None
    try:
        if artist and track:
            params: dict[str, Any] = {"artist_name": artist, "track_name": track}
            if match_duration > 0:
                params["duration"] = match_duration
            try:
                hit = _lrclib_json("get", params)
            except urllib.error.HTTPError as exc:
                if exc.code != 404:
                    raise
        if not hit or not hit.get("syncedLyrics"):
            q_str = f"{artist} {track}".strip() or clean_q
            candidates = _lrclib_json("search", {"q": q_str})
            if isinstance(candidates, list) and candidates:
                def _score(item: dict[str, Any]) -> tuple[int, float]:
                    has_sync = 1 if item.get("syncedLyrics") else 0
                    has_plain = 1 if item.get("plainLyrics") else 0
                    d = float(item.get("duration") or 0)
                    diff = abs(d - match_duration) if (match_duration > 0 and d > 0) else 0.0
                    return (has_sync * 2 + has_plain, -diff)

                best = max(candidates, key=_score)
                if best.get("syncedLyrics") or (not hit and best.get("plainLyrics")):
                    hit = best
    except Exception:
        return result

    if hit:
        synced_raw = str(hit.get("syncedLyrics") or "").strip()
        plain_raw = str(hit.get("plainLyrics") or "").strip()
        lines = _parse_lrc(synced_raw) if synced_raw else []
        if lines:
            if intro_offset >= 0.5:
                lines = [
                    {"time": round(float(item["time"]) + intro_offset, 2), "text": item["text"]}
                    for item in lines
                ]
                result["source"] = "LRCLIB + SponsorBlock"
            result["found"] = True
            result["synced"] = True
            result["lines"] = lines
            result["plain"] = plain_raw
        elif plain_raw:
            result["found"] = True
            result["synced"] = False
            result["plain"] = plain_raw
        result["artist"] = str(hit.get("artistName") or artist)
        result["title"] = str(hit.get("trackName") or track or clean_q)

    should_align = bool(yt_url and result["found"] and is_aligner_available())
    if should_align:
        result["aligning"] = True

    with _stream_lyrics_lock:
        _stream_lyrics_cache[cache_key] = (now, result)
        if len(_stream_lyrics_cache) > 40:
            oldest = min(_stream_lyrics_cache.items(), key=lambda kv: kv[1][0])[0]
            _stream_lyrics_cache.pop(oldest, None)
        start_bg = should_align and cache_key not in _stream_align_inflight
        if start_bg:
            _stream_align_inflight.add(cache_key)

    if start_bg:
        threading.Thread(
            target=_align_stream_lyrics_bg,
            args=(cache_key, yt_url, dict(result)),
            daemon=True,
        ).start()

    return result


@app.get("/api/lyrics/{filename:path}")
def get_file_lyrics(filename: str, refresh: int = Query(default=0)) -> dict[str, Any]:
    path = _resolve_download_file(filename)
    return _fetch_lyrics_for_file(path, force_refresh=bool(refresh))


@app.get("/api/cover/{filename:path}")
def get_file_cover(filename: str) -> Response:
    path = _resolve_download_file(filename)
    art = _resolve_or_fetch_cover(path)
    if not art:
        raise HTTPException(status_code=404, detail="No cover art available.")
    data, mime = art
    return Response(
        content=data,
        media_type=mime,
        headers={"Cache-Control": "public, max-age=86400"},
    )


@app.api_route("/api/files/{filename:path}", methods=["GET", "HEAD"])
def get_file(filename: str, download: int = Query(default=0)) -> FileResponse:
    path = _resolve_download_file(filename)
    mime = MIME_BY_EXT.get(path.suffix.lower(), "application/octet-stream")
    if download:
        return FileResponse(str(path), media_type=mime, filename=path.name)
    return FileResponse(str(path), media_type=mime)


@app.patch("/api/files/{filename:path}")
def rename_file(filename: str, payload: RenameRequest) -> dict[str, str]:
    path = _resolve_download_file(filename)
    new_stem = _INVALID_NAME_CHARS.sub("", payload.new_name.strip()).strip(" .")
    if not new_stem:
        raise HTTPException(status_code=400, detail="Enter a valid filename.")
    if new_stem.lower().endswith(path.suffix.lower()):
        new_stem = new_stem[: -len(path.suffix)].strip()
    if not new_stem:
        raise HTTPException(status_code=400, detail="Enter a valid filename.")

    target = path.with_name(f"{new_stem}{path.suffix}")
    out_dir = _get_output_dir().resolve()
    if target.resolve() == path.resolve():
        return {"filename": path.relative_to(out_dir).as_posix(), "title": path.stem}
    if target.exists():
        raise HTTPException(status_code=409, detail="A file with that name already exists.")

    old_stem = path.stem
    old_rel = path.relative_to(out_dir).as_posix()
    path.rename(target)
    new_rel = target.relative_to(out_dir).as_posix()
    update_archive_mapping(out_dir, old_rel, new_rel)
    covers_dir = out_dir / ".sonivex_covers"
    old_cover = covers_dir / f"{old_stem}.jpg"
    if old_cover.exists():
        try:
            old_cover.rename(covers_dir / f"{target.stem}.jpg")
        except OSError:
            pass
    old_lyrics = out_dir / ".sonivex_lyrics" / f"{old_stem}.json"
    if old_lyrics.exists():
        try:
            old_lyrics.rename(out_dir / ".sonivex_lyrics" / f"{target.stem}.json")
        except OSError:
            pass
    return {"filename": target.relative_to(out_dir).as_posix(), "title": target.stem}


@app.delete("/api/files/{filename:path}")
def delete_file(filename: str) -> dict[str, str]:
    global _settings_rev
    out_dir = _get_output_dir().resolve()
    path = _resolve_download_file(filename)
    rel = path.relative_to(out_dir).as_posix()
    stem = path.stem
    path.unlink()
    remove_file_from_archive(out_dir, rel)
    _cleanup_sidecar_cover(out_dir, stem)
    _settings_rev += 1
    return {"deleted": filename}


@app.post("/api/open-folder")
def open_downloads_folder() -> dict[str, str]:
    target = str(_get_output_dir())
    try:
        if sys.platform == "win32":
            os.startfile(target)  # type: ignore[attr-defined]
        elif sys.platform == "darwin":
            subprocess.Popen(["open", target])
        else:
            subprocess.Popen(["xdg-open", target])
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Could not open folder: {exc}") from exc
    return {"opened": target}


if __name__ == "__main__":
    import uvicorn

    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", "8000"))
    is_pythonw = "pythonw" in Path(sys.executable).name.lower()
    use_reload = (not is_pythonw) and os.environ.get("SONIVEX_RELOAD", "1") != "0"
    lan_ip = _get_lan_ip()
    print(f"Sonivex Local running at http://127.0.0.1:{port} (LAN: http://{lan_ip}:{port})")
    uvicorn.run(
        "app:app",
        host=host,
        port=port,
        reload=use_reload,
        reload_dirs=[str(BASE_DIR)] if use_reload else None,
        reload_includes=["*.py"] if use_reload else None,
    )
