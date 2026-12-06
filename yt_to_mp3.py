"""Core YouTube-to-Audio converter using yt-dlp and FFmpeg.

Supports MP3, M4A, and WAV output, YouTube search, link preview,
Start/End trimming, ID3/metadata tagging, cover art embedding,
SponsorBlock (music), FFmpeg loudness normalization, duplicate
skipping via archive, browser cookies, and title cleanup.
"""

from __future__ import annotations

import ctypes
import difflib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import unicodedata
import urllib.request
from pathlib import Path
from typing import Any, Callable
from urllib.parse import urlparse

import yt_dlp
from yt_dlp.utils import download_range_func

ALLOWED_BITRATES = ("128", "192", "256", "320")
ALLOWED_FORMATS = ("mp3", "m4a", "wav")
ALLOWED_COOKIE_BROWSERS = ("", "chrome", "edge", "firefox", "brave")
AUDIO_EXTENSIONS = {".mp3", ".m4a", ".wav"}
ARCHIVE_FILENAME = ".sonivex_archive.txt"
ARCHIVE_MAP_FILENAME = ".sonivex_archive_map.json"
NORMALIZED_FILENAME = ".sonivex_normalized.txt"
YOUTUBE_HOSTS = {
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "music.youtube.com",
    "youtu.be",
    "www.youtu.be",
}
_TIME_PART_RE = re.compile(r"^\d+(?:\.\d+)?$")

_CLUTTER_PATTERNS = [
    re.compile(
        r"\s*[\(\[\{]\s*"
        r"(?:(?:4k|8k|hd|uhd|hq|1080p|720p|full|remastered|remaster|upscaled)\s+)*"
        r"(?:"
        r"official\s+(?:(?:4k|8k|hd|uhd|hq|1080p|music|lyric(?:s)?|visualizer)\s+)*(?:video|audio|lyric(?:s)?|visualizer|mv|m/v)"
        r"|music\s+video"
        r"|lyric(?:s)?\s*(?:video)?"
        r"|audio\s*(?:only)?"
        r"|visualizer"
        r"|full\s+(?:hd|audio|video|song)"
        r"|hd|4k|8k|uhd|hq|1080p|720p|mv|m/v|remastered|remaster"
        r")"
        r"(?:\s+(?:4k|8k|hd|uhd|hq|1080p|720p|remastered|remaster|upscaled|video|audio|only))*"
        r"\s*[\)\]\}]",
        re.IGNORECASE,
    ),
    re.compile(r"\s*\|\s*(?:(?:4k|hd|official)\s+)*(?:music\s+)?(?:video|audio|lyrics?)\s*$", re.IGNORECASE),
]
_INVALID_FS_CHARS = re.compile(r'[<>:"/\\|?*\x00-\x1f]')
_WORD_RE = re.compile(r"[a-z0-9]+")
_VARIANT_KEYWORDS = {
    "remix",
    "live",
    "acoustic",
    "instrumental",
    "karaoke",
    "cover",
    "slowed",
    "reverb",
    "sped",
    "nightcore",
    "mashup",
    "demo",
    "unplugged",
    "extended",
    "club",
    "dub",
    "orchestral",
    "piano",
    "guitar",
    "session",
    "sessions",
    "acapella",
    "cappella",
    "stripped",
    "lofi",
    "8d",
    "clean",
    "explicit",
}
_NOISE_WORDS = {
    "official",
    "music",
    "video",
    "audio",
    "lyric",
    "lyrics",
    "visualizer",
    "hd",
    "hq",
    "4k",
    "mv",
    "full",
    "song",
    "1080p",
    "720p",
    "remastered",
    "ft",
    "feat",
    "featuring",
    "vevo",
    "topic",
}


class ConversionCancelled(Exception):
    """Raised when a user cancels an active conversion job."""


class AlreadyDownloaded(Exception):
    """Raised when all requested items were already recorded in the download archive."""


def is_valid_youtube_url(url: str) -> bool:
    """Return True if the string is a valid http(s) YouTube URL."""
    try:
        parsed = urlparse(url.strip())
    except ValueError:
        return False
    if parsed.scheme not in ("http", "https"):
        return False
    host = (parsed.hostname or "").lower()
    return host in YOUTUBE_HOSTS or host.endswith(".youtube.com")


def clean_video_title(title: str) -> str:
    """Remove common YouTube clutter tags and unsafe filename characters."""
    cleaned = title.strip()
    for pattern in _CLUTTER_PATTERNS:
        cleaned = pattern.sub("", cleaned)
    cleaned = _INVALID_FS_CHARS.sub("", cleaned)
    cleaned = re.sub(r"\s{2,}", " ", cleaned).strip(" -_.")
    return cleaned or "audio"


def make_dvd_safe_name(title: str, max_len: int = 64) -> str:
    """Convert a filename stem to plain ASCII (no emojis/special symbols) capped for DVD/car players."""
    normalized = unicodedata.normalize("NFKD", title).encode("ascii", "ignore").decode("ascii")
    normalized = re.sub(r"[^A-Za-z0-9 _\-\(\)&',.!]+", " ", normalized)
    normalized = re.sub(r"\s{2,}", " ", normalized).strip(" -_.")
    if len(normalized) > max_len:
        normalized = normalized[:max_len].rstrip(" -_.")
    return normalized or "track"


def _clean_artist_name(raw: str, dvd_safe: bool = False) -> str:
    """Clean YouTube channel suffixes (VEVO, - Topic) and optionally strip emojis/non-ASCII."""
    name = raw.strip()
    name = re.sub(r"\s*-\s*Topic\s*$", "", name, flags=re.IGNORECASE)
    name = re.sub(r"VEVO\s*$", "", name, flags=re.IGNORECASE).strip()
    if dvd_safe:
        name = make_dvd_safe_name(name, max_len=48)
    return name.strip(" -_.")


def _sanitize_embedded_tags(
    audio_path: Path,
    meta: dict[str, Any],
    clean_titles: bool,
    dvd_safe_names: bool,
) -> None:
    """Write clean Title and Artist (Contributing artists) tags in ID3v2.3 / MP4 format."""
    if not (clean_titles or dvd_safe_names):
        return
    ext = audio_path.suffix.lower()
    if ext not in (".mp3", ".m4a"):
        return

    raw_title = str(meta.get("title") or audio_path.stem)
    cleaned_title = clean_video_title(raw_title) if clean_titles else raw_title
    if dvd_safe_names:
        cleaned_title = make_dvd_safe_name(cleaned_title, max_len=64)

    raw_artist = str(meta.get("artist") or meta.get("uploader") or meta.get("channel") or "")
    tag_artist = _clean_artist_name(raw_artist, dvd_safe=dvd_safe_names)
    tag_title = cleaned_title

    # If title follows "Artist - Song", split cleanly into Contributing artists + Title
    if " - " in cleaned_title:
        left, right = cleaned_title.split(" - ", 1)
        left_s, right_s = left.strip(), right.strip()
        if left_s and right_s and len(left_s) <= 45:
            tag_artist = _clean_artist_name(left_s, dvd_safe=dvd_safe_names)
            tag_title = right_s

    try:
        if ext == ".mp3":
            from mutagen.easyid3 import EasyID3  # type: ignore[import-untyped]
            from mutagen.id3 import ID3NoHeaderError  # type: ignore[import-untyped]

            try:
                tags = EasyID3(str(audio_path))
            except ID3NoHeaderError:
                tags = EasyID3()
            if tag_title:
                tags["title"] = tag_title
            if tag_artist:
                tags["artist"] = tag_artist
            tags.save(str(audio_path), v2_version=3)
        elif ext == ".m4a":
            from mutagen.mp4 import MP4  # type: ignore[import-untyped]

            audio = MP4(str(audio_path))
            if tag_title:
                audio["\xa9nam"] = [tag_title]
            if tag_artist:
                audio["\xa9ART"] = [tag_artist]
            audio.save()
    except Exception:
        pass


def _normalize_title_tokens(title: str) -> tuple[str, set[str], set[str], set[str]]:
    """Return (sorted_core_multiset_str, core_word_set, variant_word_set, number_tokens)."""
    cleaned = clean_video_title(title)
    ascii_text = unicodedata.normalize("NFKD", cleaned).encode("ascii", "ignore").decode("ascii").lower()
    words = _WORD_RE.findall(ascii_text)
    word_set = set(words)
    variants = word_set & _VARIANT_KEYWORDS
    core = [w for w in words if w not in _NOISE_WORDS]
    if not core:
        core = words
    core_set = set(core)
    numbers = {w for w in core if any(ch.isdigit() for ch in w)}
    # Keep word multiplicity (so "Please Please Please" != "Please") while staying order-insensitive
    sorted_str = " ".join(sorted(core))
    return sorted_str, core_set, variants, numbers


def _extract_youtube_video_id(url: str) -> str:
    """Extract the 11-char YouTube video ID from a watch/shorts/youtu.be URL, if present."""
    try:
        parsed = urlparse(url.strip())
        host = (parsed.hostname or "").lower()
        if host == "youtu.be" or host.endswith(".youtu.be"):
            seg = parsed.path.strip("/").split("/")[0]
            return seg if len(seg) == 11 else ""
        if "v=" in parsed.query:
            for part in parsed.query.split("&"):
                if part.startswith("v="):
                    vid = part[2:].strip()
                    return vid if len(vid) == 11 else ""
        parts = [p for p in parsed.path.split("/") if p]
        if len(parts) >= 2 and parts[0] in ("shorts", "embed", "live"):
            return parts[1] if len(parts[1]) == 11 else ""
    except Exception:
        pass
    return ""


def _load_archive_map(out_dir: Path) -> dict[str, str]:
    map_path = out_dir / ARCHIVE_MAP_FILENAME
    if not map_path.exists():
        return {}
    try:
        data = json.loads(map_path.read_text(encoding="utf-8"))
        return {str(k): str(v) for k, v in data.items()} if isinstance(data, dict) else {}
    except Exception:
        return {}


def _save_archive_map(out_dir: Path, mapping: dict[str, str]) -> None:
    map_path = out_dir / ARCHIVE_MAP_FILENAME
    try:
        map_path.write_text(json.dumps(mapping, indent=2), encoding="utf-8")
    except OSError:
        pass


def _remove_archive_keys(out_dir: Path, keys_to_remove: set[str]) -> None:
    if not keys_to_remove:
        return
    archive_path = out_dir / ARCHIVE_FILENAME
    if not archive_path.exists():
        return
    try:
        lines = archive_path.read_text(encoding="utf-8").splitlines()
        kept = [ln for ln in lines if ln.strip() and ln.strip() not in keys_to_remove]
        if len(kept) != len([ln for ln in lines if ln.strip()]):
            archive_path.write_text(("\n".join(kept) + "\n") if kept else "", encoding="utf-8")
    except OSError:
        pass


def record_archive_mapping(out_dir: Path, video_id: str, rel_filename: str) -> None:
    vid = str(video_id or "").strip()
    if not vid or not rel_filename:
        return
    mapping = _load_archive_map(out_dir)
    mapping[f"youtube {vid}"] = rel_filename
    _save_archive_map(out_dir, mapping)


def remove_file_from_archive(out_dir: Path, rel_filename: str) -> None:
    """Remove any archive entry mapped to a deleted file so it can be downloaded again."""
    norm_rel = rel_filename.replace("\\", "/")
    mapping = _load_archive_map(out_dir)
    stale_keys = {k for k, v in mapping.items() if v.replace("\\", "/") == norm_rel}
    if stale_keys:
        for k in stale_keys:
            mapping.pop(k, None)
        _save_archive_map(out_dir, mapping)
        _remove_archive_keys(out_dir, stale_keys)


def update_archive_mapping(out_dir: Path, old_rel: str, new_rel: str) -> None:
    """Keep archive mapping in sync when a saved file is renamed or moved."""
    old_norm = old_rel.replace("\\", "/")
    new_norm = new_rel.replace("\\", "/")
    mapping = _load_archive_map(out_dir)
    changed = False
    for k, v in list(mapping.items()):
        if v.replace("\\", "/") == old_norm:
            mapping[k] = new_norm
            changed = True
    if changed:
        _save_archive_map(out_dir, mapping)


def prune_deleted_from_archive(out_dir: Path, allow_legacy_video_id: str = "") -> None:
    """Prune archive entries whose saved files were deleted from disk (in-app or Explorer)."""
    mapping = _load_archive_map(out_dir)
    stale_keys: set[str] = set()
    changed = False
    for key, rel in list(mapping.items()):
        if not (out_dir / rel).exists():
            stale_keys.add(key)
            mapping.pop(key, None)
            changed = True
    if changed:
        _save_archive_map(out_dir, mapping)
    if allow_legacy_video_id:
        legacy_key = f"youtube {allow_legacy_video_id}"
        mapped_rel = mapping.get(legacy_key)
        if not mapped_rel or not (out_dir / mapped_rel).exists():
            stale_keys.add(legacy_key)
    _remove_archive_keys(out_dir, stale_keys)


def find_duplicate_file(title: str, directory: Path) -> Path | None:
    """Return an existing audio file in `directory` that matches `title` (word-accurate fuzzy match)."""
    if not title or not directory.exists():
        return None
    in_sorted, in_words, in_variants, in_nums = _normalize_title_tokens(title)
    if not in_sorted:
        return None

    best_match: Path | None = None
    best_score = 0.0

    for path in directory.iterdir():
        if not path.is_file() or path.suffix.lower() not in AUDIO_EXTENSIONS:
            continue
        ex_sorted, ex_words, ex_variants, ex_nums = _normalize_title_tokens(path.stem)
        if not ex_sorted:
            continue
        # Never treat a remix/live/acoustic/sessions/etc. as a duplicate of the original (or vice versa)
        if in_variants != ex_variants:
            continue
        # Never treat different numbered parts/volumes/decades (e.g. Vol 1 vs Vol 2, 70s vs 80s) as duplicates
        if in_nums != ex_nums:
            continue

        # Exact normalized word-multiset match (handles punctuation, accents, word order, Official Video/Lyrics/ft.)
        if in_sorted == ex_sorted:
            return path

        # For longer multi-word titles (4+ unique words), allow high word-level overlap (e.g. extra artist credit),
        # but never match purely on character similarity (avoids "Paraluman" vs "Paralumbay" false positives).
        union = in_words | ex_words
        jaccard = (len(in_words & ex_words) / len(union)) if union else 0.0
        if len(in_words) >= 4 and len(ex_words) >= 4 and jaccard >= 0.85 and jaccard > best_score:
            best_score = jaccard
            best_match = path

    return best_match


def parse_timestamp(value: str | None) -> float | None:
    """Parse a timestamp like '90', '1:30', or '01:02:03' into seconds."""
    if value is None:
        return None
    text = value.strip()
    if not text:
        return None

    parts = text.split(":")
    if len(parts) > 3:
        raise ValueError(f"Invalid timestamp '{text}'. Use SS, MM:SS, or HH:MM:SS.")

    nums: list[float] = []
    for part in parts:
        p = part.strip()
        if not _TIME_PART_RE.match(p):
            raise ValueError(f"Invalid timestamp '{text}'. Use SS, MM:SS, or HH:MM:SS.")
        nums.append(float(p))

    if len(nums) == 1:
        seconds = nums[0]
    elif len(nums) == 2:
        if nums[1] >= 60:
            raise ValueError(f"Invalid seconds in '{text}'.")
        seconds = nums[0] * 60 + nums[1]
    else:
        if nums[1] >= 60 or nums[2] >= 60:
            raise ValueError(f"Invalid minutes/seconds in '{text}'.")
        seconds = nums[0] * 3600 + nums[1] * 60 + nums[2]

    if seconds < 0:
        raise ValueError("Timestamps cannot be negative.")
    return seconds


def get_ffmpeg_path() -> str | None:
    """Locate FFmpeg on system PATH, falling back to imageio-ffmpeg's bundled binary."""
    system_ffmpeg = shutil.which("ffmpeg")
    if system_ffmpeg:
        return system_ffmpeg
    try:
        import imageio_ffmpeg  # type: ignore[import-untyped]

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return None


def has_ffprobe() -> bool:
    """Return True if ffprobe is available on PATH or beside the located ffmpeg binary."""
    if shutil.which("ffprobe"):
        return True
    ff = get_ffmpeg_path()
    if ff:
        parent = Path(ff).parent
        for name in ("ffprobe.exe", "ffprobe"):
            if (parent / name).exists():
                return True
    return False


def get_ytdlp_version() -> str:
    """Return the currently loaded yt-dlp version string."""
    return getattr(yt_dlp.version, "__version__", "unknown")


def _pick_thumbnail(entry: dict[str, Any]) -> str:
    if entry.get("thumbnail"):
        return str(entry["thumbnail"])
    thumbs = entry.get("thumbnails") or []
    if thumbs:
        return str(thumbs[-1].get("url") or "")
    vid = entry.get("id")
    if vid:
        return f"https://i.ytimg.com/vi/{vid}/mqdefault.jpg"
    return ""


def search_youtube(query: str, limit: int = 5, cookies_browser: str = "") -> list[dict[str, Any]]:
    """Search YouTube and return top matching videos quickly using flat extraction."""
    cleaned = query.strip()
    if not cleaned:
        return []
    count = max(1, min(10, int(limit)))
    ydl_opts: dict[str, Any] = {
        "extract_flat": True,
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
    }
    if cookies_browser in ALLOWED_COOKIE_BROWSERS and cookies_browser:
        ydl_opts["cookiesfrombrowser"] = (cookies_browser,)

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(f"ytsearch{count}:{cleaned}", download=False)

    results: list[dict[str, Any]] = []
    for entry in (info or {}).get("entries") or []:
        if not entry:
            continue
        vid = entry.get("id") or ""
        url = entry.get("url") or ""
        if url and not url.startswith("http"):
            url = f"https://www.youtube.com/watch?v={vid or url}"
        elif not url and vid:
            url = f"https://www.youtube.com/watch?v={vid}"
        if not url:
            continue
        results.append(
            {
                "id": vid,
                "title": entry.get("title") or "Untitled",
                "channel": entry.get("channel") or entry.get("uploader") or "",
                "duration": entry.get("duration") or 0,
                "thumbnail": _pick_thumbnail(entry),
                "url": url,
            }
        )
    return results


def preview_youtube_url(url: str, cookies_browser: str = "") -> dict[str, Any]:
    """Fetch fast metadata preview for a YouTube video or playlist URL."""
    cleaned = url.strip()
    if not is_valid_youtube_url(cleaned):
        raise ValueError("Enter a valid YouTube URL.")

    ydl_opts: dict[str, Any] = {
        "extract_flat": "in_playlist",
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
    }
    if cookies_browser in ALLOWED_COOKIE_BROWSERS and cookies_browser:
        ydl_opts["cookiesfrombrowser"] = (cookies_browser,)

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(cleaned, download=False)

    if not info:
        raise RuntimeError("Could not read video information.")

    is_playlist = info.get("_type") == "playlist" or "entries" in info
    entries = list(info.get("entries") or []) if is_playlist else []
    first = entries[0] if entries else info

    return {
        "is_playlist": is_playlist,
        "playlist_count": len(entries) if is_playlist else 1,
        "title": info.get("title") or first.get("title") or "Untitled",
        "channel": info.get("channel") or info.get("uploader") or first.get("channel") or "",
        "duration": 0 if is_playlist else (info.get("duration") or 0),
        "thumbnail": _pick_thumbnail(info) or _pick_thumbnail(first),
        "url": cleaned,
    }


def get_audio_stream_info(url: str, cookies_browser: str = "") -> dict[str, Any]:
    """Resolve a direct playable audio stream URL and headers for live preview."""
    cleaned = url.strip()
    if not is_valid_youtube_url(cleaned):
        raise ValueError("Enter a valid YouTube URL.")

    ydl_opts: dict[str, Any] = {
        "format": "bestaudio[ext=m4a]/bestaudio[ext=webm]/bestaudio/best",
        "noplaylist": True,
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
    }
    if cookies_browser in ALLOWED_COOKIE_BROWSERS and cookies_browser:
        ydl_opts["cookiesfrombrowser"] = (cookies_browser,)

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(cleaned, download=False)

    if not info or not info.get("url"):
        raise RuntimeError("Could not resolve playable audio stream.")

    ext = str(info.get("ext") or "m4a").lower()
    mime = "audio/mp4" if ext in ("m4a", "mp4") else ("audio/webm" if ext == "webm" else "audio/mpeg")
    return {
        "stream_url": str(info["url"]),
        "headers": dict(info.get("http_headers") or {}),
        "mime_type": mime,
        "title": str(info.get("title") or "Preview"),
    }


def _format_bytes(num_bytes: float | None) -> str:
    if not num_bytes or num_bytes <= 0:
        return ""
    units = ("B", "KB", "MB", "GB")
    size = float(num_bytes)
    for unit in units:
        if size < 1024.0 or unit == units[-1]:
            return f"{size:.1f} {unit}" if unit != "B" else f"{int(size)} B"
        size /= 1024.0
    return ""


def _format_eta(seconds: float | int | None) -> str:
    if seconds is None or seconds < 0:
        return ""
    total = int(seconds)
    mins, secs = divmod(total, 60)
    if mins >= 60:
        hrs, mins = divmod(mins, 60)
        return f"{hrs}h {mins:02d}m"
    return f"{mins}:{secs:02d}"


def is_valid_audio_file(path: Path) -> bool:
    """Return True if path exists, is non-empty, and does not start with all-zero bytes."""
    try:
        if not path.exists() or not path.is_file() or path.stat().st_size == 0:
            return False
        with path.open("rb") as fh:
            sample = fh.read(4096)
        return bool(sample) and any(b != 0 for b in sample)
    except OSError:
        return False


def _copy_and_verify(src: Path, dest: Path) -> None:
    """Copy src to dest, flush to disk, and verify the written file is not zero-corrupted."""
    with src.open("rb") as rfh, dest.open("wb") as wfh:
        shutil.copyfileobj(rfh, wfh, length=1024 * 1024)
        wfh.flush()
        os.fsync(wfh.fileno())
    if not is_valid_audio_file(dest):
        raise RuntimeError(
            f"Saved file on '{dest.parent}' read back corrupted (all zeros). "
            "Your USB drive may be failing — try saving to a folder on C: in Settings."
        )


def _norm_signature(path: Path, root: Path) -> str:
    st = path.stat()
    rel = path.resolve().relative_to(root.resolve()).as_posix()
    return f"{rel}|{st.st_size}|{int(st.st_mtime)}"


def load_normalized_set(root: Path) -> set[str]:
    marker = root.resolve() / NORMALIZED_FILENAME
    if not marker.exists():
        return set()
    try:
        return {line.strip() for line in marker.read_text(encoding="utf-8").splitlines() if line.strip()}
    except OSError:
        return set()


def record_normalized_file(path: Path, root: Path) -> None:
    try:
        sig = _norm_signature(path, root)
        marker = root.resolve() / NORMALIZED_FILENAME
        existing = load_normalized_set(root)
        if sig not in existing:
            with marker.open("a", encoding="utf-8") as fh:
                fh.write(sig + "\n")
    except OSError:
        pass


def is_file_normalized(path: Path, root: Path, normalized_set: set[str] | None = None) -> bool:
    try:
        sigs = normalized_set if normalized_set is not None else load_normalized_set(root)
        return _norm_signature(path, root) in sigs
    except OSError:
        return False


def _save_sidecar_cover(out_dir: Path, stem: str, thumb_url: str) -> None:
    """Best-effort save of a track's cover thumbnail into hidden .sonivex_covers/ for UI display."""
    if not thumb_url or not stem:
        return
    try:
        covers_dir = out_dir / ".sonivex_covers"
        covers_dir.mkdir(parents=True, exist_ok=True)
        dest = covers_dir / f"{stem}.jpg"
        if dest.exists() and dest.stat().st_size > 0:
            return
        req = urllib.request.Request(thumb_url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=8) as resp:
            data = resp.read()
        if data and len(data) > 512:
            dest.write_bytes(data)
    except Exception:
        pass


def _unique_path(directory: Path, stem: str, suffix: str) -> Path:
    candidate = directory / f"{stem}{suffix}"
    if not candidate.exists():
        return candidate
    idx = 2
    while True:
        alt = directory / f"{stem} ({idx}){suffix}"
        if not alt.exists():
            return alt
        idx += 1


def download_mp3(
    url: str,
    output_dir: str | Path = "downloads",
    bitrate: str = "320",
    audio_format: str = "mp3",
    embed_metadata: bool = True,
    embed_thumbnail: bool = True,
    clean_titles: bool = False,
    dvd_safe_names: bool = False,
    sponsorblock_music: bool = False,
    normalize_audio: bool = False,
    skip_duplicates: bool = False,
    cookies_browser: str = "",
    allow_playlist: bool = False,
    start_time: str | None = None,
    end_time: str | None = None,
    progress_callback: Callable[[dict[str, Any]], None] | None = None,
    cancel_event: threading.Event | None = None,
) -> list[dict[str, Any]]:
    """Download a YouTube video (or playlist) and convert it to MP3, M4A, or WAV."""
    cleaned_url = url.strip()
    if not is_valid_youtube_url(cleaned_url):
        raise ValueError("Enter a valid YouTube URL.")

    start_sec = parse_timestamp(start_time)
    end_sec = parse_timestamp(end_time)
    if start_sec is not None and end_sec is not None and end_sec <= start_sec:
        raise ValueError("End time must be greater than start time.")

    fmt = audio_format.lower() if audio_format.lower() in ALLOWED_FORMATS else "mp3"
    quality = bitrate if bitrate in ALLOWED_BITRATES else "320"
    # Older DVD/car players can choke on embedded JPEG cover art, so skip art in DVD-safe mode
    use_thumbnail = embed_thumbnail and fmt in ("mp3", "m4a") and not dvd_safe_names
    browser = cookies_browser.lower().strip() if cookies_browser else ""
    if browser not in ALLOWED_COOKIE_BROWSERS:
        browser = ""

    ffmpeg_path = get_ffmpeg_path()
    if not ffmpeg_path:
        raise RuntimeError(
            "FFmpeg was not found. Install FFmpeg or run 'pip install imageio-ffmpeg'."
        )

    out_path = Path(output_dir).resolve()
    out_path.mkdir(parents=True, exist_ok=True)
    archive_path = out_path / ARCHIVE_FILENAME

    # Stage conversion on local temp drive if output_dir is on a different drive (e.g. USB stick)
    temp_root = Path(tempfile.gettempdir()).resolve()
    use_staging = out_path.drive.lower() != temp_root.drive.lower()
    staging_ctx = tempfile.TemporaryDirectory(prefix="sonivex_") if use_staging else None
    work_dir = Path(staging_ctx.name).resolve() if staging_ctx else out_path

    completed_files: list[Path] = []
    skipped_matches: list[tuple[str, str]] = []
    state: dict[str, Any] = {
        "title": "",
        "thumbnail": "",
        "current_index": 1,
        "total_items": 1,
    }

    def emit(payload: dict[str, Any]) -> None:
        if progress_callback:
            progress_callback(payload)

    def check_cancelled() -> None:
        if cancel_event and cancel_event.is_set():
            raise ConversionCancelled("Conversion cancelled.")

    def progress_hook(d: dict[str, Any]) -> None:
        check_cancelled()
        info = d.get("info_dict") or {}
        if info.get("title"):
            state["title"] = str(info["title"])
        thumb = _pick_thumbnail(info)
        if thumb:
            state["thumbnail"] = thumb
        if info.get("playlist_index"):
            state["current_index"] = int(info["playlist_index"])
        if info.get("n_entries"):
            state["total_items"] = int(info["n_entries"])

        status = d.get("status")
        if status == "downloading":
            total = d.get("total_bytes") or d.get("total_bytes_estimate") or 0
            downloaded = d.get("downloaded_bytes") or 0
            if total > 0:
                percent = round((downloaded / total) * 100, 1)
            else:
                frag_idx = d.get("fragment_index") or 0
                frag_cnt = d.get("fragment_count") or 0
                percent = round((frag_idx / frag_cnt) * 100, 1) if frag_cnt > 0 else 0.0
            speed = d.get("speed")
            eta = d.get("eta")
            emit(
                {
                    "stage": "downloading",
                    "percent": min(99.0, max(0.0, percent)),
                    "speed": f"{_format_bytes(speed)}/s" if speed else "",
                    "eta": _format_eta(eta),
                    "title": state["title"],
                    "thumbnail": state["thumbnail"],
                    "current_index": state["current_index"],
                    "total_items": state["total_items"],
                }
            )
        elif status == "finished":
            emit(
                {
                    "stage": "converting",
                    "percent": 100.0,
                    "speed": "",
                    "eta": "",
                    "title": state["title"],
                    "thumbnail": state["thumbnail"],
                    "current_index": state["current_index"],
                    "total_items": state["total_items"],
                }
            )

    def postprocessor_hook(d: dict[str, Any]) -> None:
        check_cancelled()
        pp_name = str(d.get("postprocessor") or "")
        pp_status = d.get("status")
        if pp_status == "started":
            stage = "converting"
            if "SponsorBlock" in pp_name or "ModifyChapters" in pp_name:
                stage = "sponsorblock"
            elif "Thumbnail" in pp_name:
                stage = "artwork"
            elif "Metadata" in pp_name:
                stage = "tagging"
            emit(
                {
                    "stage": stage,
                    "percent": 100.0,
                    "speed": "",
                    "eta": "",
                    "title": state["title"],
                    "thumbnail": state["thumbnail"],
                    "current_index": state["current_index"],
                    "total_items": state["total_items"],
                }
            )
        elif pp_status == "finished":
            info = d.get("info_dict") or {}
            filepath = info.get("filepath")
            if filepath and str(filepath).lower().endswith(f".{fmt}"):
                p = Path(filepath)
                if p.exists() and p not in completed_files:
                    completed_files.append(p)

    extract_pp: dict[str, Any] = {
        "key": "FFmpegExtractAudio",
        "preferredcodec": fmt,
    }
    if fmt != "wav":
        extract_pp["preferredquality"] = quality

    postprocessors: list[dict[str, Any]] = []
    if sponsorblock_music and has_ffprobe():
        postprocessors.append({"key": "SponsorBlock", "categories": ["music_offtopic"]})
        postprocessors.append(
            {"key": "ModifyChapters", "remove_sponsor_segments": ["music_offtopic"]}
        )

    postprocessors.append(extract_pp)
    if use_thumbnail:
        postprocessors.append({"key": "FFmpegThumbnailsConvertor", "format": "jpg"})
    if embed_metadata:
        postprocessors.append({"key": "FFmpegMetadata", "add_metadata": True})
    if use_thumbnail:
        postprocessors.append({"key": "EmbedThumbnail", "already_have_thumbnail": False})

    trim_suffix = ""
    if start_sec is not None or end_sec is not None:
        s_label = (start_time or "0").strip().replace(":", "-")
        e_label = (end_time or "end").strip().replace(":", "-")
        trim_suffix = f" [{s_label}-{e_label}]"

    ydl_opts: dict[str, Any] = {
        "format": "bestaudio/best",
        "outtmpl": str(work_dir / f"%(title).165B{trim_suffix}.%(ext)s"),
        "windowsfilenames": True,
        "noplaylist": not allow_playlist,
        "ffmpeg_location": ffmpeg_path,
        "writethumbnail": use_thumbnail,
        "postprocessors": postprocessors,
        "progress_hooks": [progress_hook],
        "postprocessor_hooks": [postprocessor_hook],
        "quiet": True,
        "no_warnings": True,
        "overwrites": True,
    }

    extract_args: list[str] = []
    if fmt == "mp3":
        # 44.1 kHz + ID3v2.3 ensures maximum compatibility with Samsung DVD & car stereo players
        extract_args.extend(["-ar", "44100", "-id3v2_version", "3"])
    if normalize_audio:
        extract_args.extend(["-af", "loudnorm=I=-14:TP=-1.5:LRA=11"])
    if extract_args:
        ydl_opts["postprocessor_args"] = {"extractaudio": extract_args}

    # Skip duplicates via archive + fuzzy existing filename match (disabled when trimming a clip)
    use_archive = skip_duplicates and start_sec is None and end_sec is None
    if use_archive:
        single_vid_id = "" if allow_playlist else _extract_youtube_video_id(cleaned_url)
        prune_deleted_from_archive(out_path, allow_legacy_video_id=single_vid_id)
        ydl_opts["download_archive"] = str(archive_path)

        def _duplicate_filter(info_dict: dict[str, Any], *, incomplete: bool = False) -> str | None:
            check_cancelled()
            vid_title = str(info_dict.get("title") or "").strip()
            if not vid_title:
                return None
            matched = find_duplicate_file(vid_title, out_path)
            if matched is not None:
                state["title"] = vid_title
                skipped_matches.append((vid_title, matched.name))
                emit(
                    {
                        "stage": "fetching",
                        "percent": 0.0,
                        "speed": "",
                        "eta": "",
                        "title": vid_title,
                        "current_index": state["current_index"],
                        "total_items": state["total_items"],
                    }
                )
                return f'Already exists as "{matched.name}"'
            return None

        ydl_opts["match_filter"] = _duplicate_filter

    if browser:
        ydl_opts["cookiesfrombrowser"] = (browser,)

    if start_sec is not None or end_sec is not None:
        range_start = start_sec if start_sec is not None else 0.0
        range_end = end_sec if end_sec is not None else math.inf
        ydl_opts["download_ranges"] = download_range_func(None, [(range_start, range_end)])
        ydl_opts["force_keyframes_at_cuts"] = True

    emit(
        {
            "stage": "fetching",
            "percent": 0.0,
            "speed": "",
            "eta": "",
            "title": "",
            "current_index": 1,
            "total_items": 1,
        }
    )

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            check_cancelled()
            info = ydl.extract_info(cleaned_url, download=True)

        entries: list[dict[str, Any]] = []
        if info:
            if "entries" in info and info["entries"]:
                entries = [e for e in info["entries"] if e]
            else:
                entries = [info]

        # Also harvest final postprocessed paths from yt-dlp's requested_downloads
        for meta in entries:
            for rd in meta.get("requested_downloads") or []:
                fp = rd.get("filepath")
                if fp and str(fp).lower().endswith(f".{fmt}"):
                    p = Path(fp)
                    if p.exists() and p not in completed_files:
                        completed_files.append(p)
            if not completed_files:
                title = meta.get("title") or "audio"
                expected = work_dir / f"{title}{trim_suffix}.{fmt}"
                if expected.exists() and expected not in completed_files:
                    completed_files.append(expected)

        results: list[dict[str, Any]] = []
        for idx, audio_file in enumerate(completed_files):
            meta = entries[idx] if idx < len(entries) else {}
            if not is_valid_audio_file(audio_file):
                raise RuntimeError(f"Converted file '{audio_file.name}' is empty or corrupted.")

            desired_stem = clean_video_title(audio_file.stem) if clean_titles else audio_file.stem
            if dvd_safe_names:
                desired_stem = make_dvd_safe_name(desired_stem)
            if not desired_stem:
                desired_stem = audio_file.stem

            if use_staging:
                final_file = _unique_path(out_path, desired_stem, audio_file.suffix)
                _copy_and_verify(audio_file, final_file)
            else:
                final_file = audio_file
                if (clean_titles or dvd_safe_names) and desired_stem != audio_file.stem:
                    target = _unique_path(audio_file.parent, desired_stem, audio_file.suffix)
                    try:
                        audio_file.rename(target)
                        final_file = target
                    except OSError:
                        final_file = audio_file
                if not is_valid_audio_file(final_file):
                    raise RuntimeError(
                        f"Saved file on '{out_path}' read back corrupted (all zeros). "
                        "Check your drive health or switch Save Folder in Settings."
                    )

            if embed_metadata and (clean_titles or dvd_safe_names):
                _sanitize_embedded_tags(
                    final_file,
                    meta=meta,
                    clean_titles=clean_titles,
                    dvd_safe_names=dvd_safe_names,
                )

            stat = final_file.stat()
            if normalize_audio and fmt == "mp3":
                record_normalized_file(final_file, out_path)
            vid_id = str(meta.get("id") or "")
            if vid_id:
                try:
                    record_archive_mapping(out_path, vid_id, final_file.relative_to(out_path).as_posix())
                except Exception:
                    pass
            thumb_url = _pick_thumbnail(meta) or state.get("thumbnail", "")
            if thumb_url:
                _save_sidecar_cover(out_path, final_file.stem, thumb_url)
            results.append(
                {
                    "filename": final_file.name,
                    "title": final_file.stem if (clean_titles or dvd_safe_names) else (meta.get("title") or final_file.stem),
                    "uploader": meta.get("uploader") or meta.get("channel") or "",
                    "thumbnail": thumb_url,
                    "duration": meta.get("duration") or 0,
                    "bitrate": 0 if fmt == "wav" else int(quality),
                    "format": fmt,
                    "size_bytes": stat.st_size,
                }
            )

        if not results and skipped_matches:
            _, existing_name = skipped_matches[0]
            raise AlreadyDownloaded(f'Matches existing file "{existing_name}".')

        if not results and use_archive and archive_path.exists():
            raise AlreadyDownloaded("Already downloaded (in archive).")

        if not results:
            raise RuntimeError(f"No {fmt.upper()} file was generated. The video may be unavailable.")

        return results
    finally:
        if staging_ctx is not None:
            staging_ctx.cleanup()


def list_removable_drives() -> list[dict[str, Any]]:
    """Detect plugged-in removable USB drives (Windows GetDriveTypeW == 2)."""
    drives: list[dict[str, Any]] = []
    if sys.platform == "win32":
        kernel32 = ctypes.windll.kernel32
        bitmask = kernel32.GetLogicalDrives()
        for idx in range(26):
            if not (bitmask & (1 << idx)):
                continue
            letter = chr(ord("A") + idx)
            root = f"{letter}:\\"
            if kernel32.GetDriveTypeW(root) != 2:
                continue
            vol_buf = ctypes.create_unicode_buffer(261)
            label = ""
            try:
                if kernel32.GetVolumeInformationW(root, vol_buf, 261, None, None, None, None, 0):
                    label = vol_buf.value.strip()
            except Exception:
                pass
            try:
                usage = shutil.disk_usage(root)
                free_b, total_b = usage.free, usage.total
            except OSError:
                continue
            drives.append(
                {
                    "path": root,
                    "letter": f"{letter}:",
                    "label": label or f"USB Drive ({letter}:)",
                    "free_bytes": free_b,
                    "total_bytes": total_b,
                }
            )
    else:
        for base in (Path("/Volumes"), Path("/media"), Path("/run/media")):
            if not base.exists():
                continue
            for item in base.iterdir():
                if item.is_dir():
                    try:
                        usage = shutil.disk_usage(item)
                        drives.append(
                            {
                                "path": str(item),
                                "letter": item.name,
                                "label": item.name,
                                "free_bytes": usage.free,
                                "total_bytes": usage.total,
                            }
                        )
                    except OSError:
                        pass
    return drives


def preview_usb_sync(
    source_dir: Path,
    drive_path: str,
    subfolder: str = "Sonivex Music",
    dvd_safe: bool = True,
    exclude_dir: Path | None = None,
) -> dict[str, Any]:
    """Read-only diff preview of how many new tracks and bytes are ready to sync to a USB drive."""
    src_root = source_dir.resolve()
    usb_root = Path(drive_path).resolve()
    if not usb_root.exists():
        raise ValueError(f"USB drive '{drive_path}' is not mounted or accessible.")
    if src_root.drive and usb_root.drive and src_root.drive.lower() == usb_root.drive.lower():
        return {
            "same_drive": True,
            "new_count": 0,
            "new_bytes": 0,
            "up_to_date_count": 0,
            "total_count": 0,
            "usb_free_bytes": shutil.disk_usage(usb_root).free,
            "enough_space": True,
        }
    excl = exclude_dir.resolve() if exclude_dir else None
    clean_sub = re.sub(r"[^A-Za-z0-9 _\-]+", "", subfolder.strip()).strip(" .-_")
    dest_root = (usb_root / clean_sub) if clean_sub else usb_root

    new_count = 0
    new_bytes = 0
    up_to_date = 0

    for src in src_root.rglob("*"):
        if (
            not src.is_file()
            or src.suffix.lower() not in AUDIO_EXTENSIONS
            or any(part.startswith(".") for part in src.relative_to(src_root).parts)
            or (excl is not None and src.resolve().is_relative_to(excl))
        ):
            continue
        if not is_valid_audio_file(src):
            continue
        rel_parent = src.parent.relative_to(src_root)
        if dvd_safe:
            safe_parts = [make_dvd_safe_name(part, max_len=32) for part in rel_parent.parts]
            target_dir = dest_root.joinpath(*safe_parts) if safe_parts else dest_root
            dest_stem = make_dvd_safe_name(clean_video_title(src.stem), max_len=64)
            dest_file = target_dir / f"{dest_stem}{src.suffix.lower()}"
        else:
            target_dir = dest_root / rel_parent
            dest_file = target_dir / src.name

        try:
            src_size = src.stat().st_size
        except OSError:
            continue
        if dest_file.exists():
            try:
                if dest_file.stat().st_size == src_size:
                    up_to_date += 1
                    continue
            except OSError:
                pass
        new_count += 1
        new_bytes += src_size

    free_bytes = shutil.disk_usage(usb_root).free
    headroom = 16 * 1024 * 1024
    return {
        "same_drive": False,
        "new_count": new_count,
        "new_bytes": new_bytes,
        "up_to_date_count": up_to_date,
        "total_count": new_count + up_to_date,
        "usb_free_bytes": free_bytes,
        "enough_space": (new_bytes == 0) or (free_bytes >= new_bytes + headroom),
    }


def sync_library_to_usb(
    source_dir: Path,
    drive_path: str,
    subfolder: str = "Sonivex Music",
    dvd_safe: bool = True,
    exclude_dir: Path | None = None,
) -> dict[str, Any]:
    """Copy new/missing valid audio tracks to a USB drive with fsync + post-write zero-byte verification."""
    src_root = source_dir.resolve()
    usb_root = Path(drive_path).resolve()
    if not usb_root.exists():
        raise ValueError(f"USB drive '{drive_path}' is not mounted or accessible.")
    if src_root.drive and usb_root.drive and src_root.drive.lower() == usb_root.drive.lower():
        raise ValueError(
            f"Output folder is already on {src_root.drive} — switch Output folder to another drive (e.g. C:) before syncing to USB."
        )
    excl = exclude_dir.resolve() if exclude_dir else None

    clean_sub = re.sub(r"[^A-Za-z0-9 _\-]+", "", subfolder.strip()).strip(" .-_")
    dest_root = (usb_root / clean_sub) if clean_sub else usb_root

    files = sorted(
        (
            p
            for p in src_root.rglob("*")
            if p.is_file()
            and p.suffix.lower() in AUDIO_EXTENSIONS
            and not any(part.startswith(".") for part in p.relative_to(src_root).parts)
            and (excl is None or not p.resolve().is_relative_to(excl))
        ),
        key=lambda p: p.stat().st_mtime,
        reverse=True,
    )

    # Pre-plan copies and check USB free space before writing any file
    plan: list[tuple[Path, Path, int]] = []
    skipped = 0
    verified = 0
    failed = 0
    needed_bytes = 0

    for src in files:
        if not is_valid_audio_file(src):
            failed += 1
            continue
        rel_parent = src.parent.relative_to(src_root)
        if dvd_safe:
            safe_parts = [make_dvd_safe_name(part, max_len=32) for part in rel_parent.parts]
            target_dir = dest_root.joinpath(*safe_parts) if safe_parts else dest_root
            dest_stem = make_dvd_safe_name(clean_video_title(src.stem), max_len=64)
            dest_file = target_dir / f"{dest_stem}{src.suffix.lower()}"
        else:
            target_dir = dest_root / rel_parent
            dest_file = target_dir / src.name

        src_size = src.stat().st_size
        if dest_file.exists() and dest_file.stat().st_size == src_size and is_valid_audio_file(dest_file):
            skipped += 1
            verified += 1
            continue

        plan.append((src, dest_file, src_size))
        needed_bytes += src_size

    try:
        avail_bytes = shutil.disk_usage(usb_root).free
    except OSError:
        avail_bytes = 0

    safety_margin = 16 * 1024 * 1024  # keep 16 MB headroom on USB
    if plan and avail_bytes > 0 and needed_bytes > max(0, avail_bytes - safety_margin):
        raise ValueError(
            f"Not enough free space on USB ({_format_bytes(needed_bytes)} needed, {_format_bytes(avail_bytes)} free)."
        )

    dest_root.mkdir(parents=True, exist_ok=True)
    copied = 0
    copied_bytes = 0

    for src, dest_file, src_size in plan:
        dest_file.parent.mkdir(parents=True, exist_ok=True)
        try:
            _copy_and_verify(src, dest_file)
            copied += 1
            verified += 1
            copied_bytes += src_size
        except Exception:
            failed += 1

    free_bytes = 0
    try:
        free_bytes = shutil.disk_usage(usb_root).free
    except OSError:
        pass

    return {
        "dest_dir": str(dest_root),
        "copied_count": copied,
        "skipped_count": skipped,
        "verified_count": verified,
        "failed_count": failed,
        "copied_bytes": copied_bytes,
        "usb_free_bytes": free_bytes,
    }


def eject_removable_drive(drive_path: str) -> dict[str, Any]:
    """Safely eject a removable USB drive using Windows Shell Eject (or diskutil/umount)."""
    drives = list_removable_drives()
    target = Path(drive_path).resolve()
    match = next((d for d in drives if Path(d["path"]).resolve() == target), None)
    if not match:
        raise ValueError(f"'{drive_path}' is not an active removable USB drive.")

    if sys.platform == "win32":
        letter = match["letter"]  # e.g. "D:"
        ps = (
            f"$sh = New-Object -ComObject Shell.Application; "
            f"$item = $sh.Namespace(17).ParseName('{letter}'); "
            f"if (-not $item) {{ exit 2 }}; "
            f"$item.InvokeVerb('Eject')"
        )
        creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
        proc = subprocess.run(
            ["powershell", "-NoProfile", "-Command", ps],
            capture_output=True,
            text=True,
            timeout=15,
            creationflags=creationflags,
        )
        if proc.returncode != 0:
            raise RuntimeError("Could not eject USB drive — make sure no files on it are open.")
    elif sys.platform == "darwin":
        subprocess.run(["diskutil", "eject", str(target)], check=True, timeout=15)
    else:
        subprocess.run(["umount", str(target)], check=True, timeout=15)

    return {"ejected": match["letter"], "label": match["label"]}


def reencode_audio_file(
    path: Path,
    bitrate: str = "320",
    normalize: bool = True,
    dvd_safe_name: bool = False,
) -> Path:
    """Re-encode an existing audio file to 44.1 kHz MP3 (ID3v2.3) with optional -14 LUFS loudness normalization."""
    ffmpeg = get_ffmpeg_path()
    if not ffmpeg:
        raise RuntimeError("FFmpeg not found.")
    if not path.exists() or not is_valid_audio_file(path):
        raise ValueError(f"Invalid or corrupted audio file: {path.name}")

    quality = bitrate if bitrate in ALLOWED_BITRATES else "320"
    out_ext = ".mp3"
    tmp_path = path.with_name(f".sonivex_reenc_{path.stem}{out_ext}")

    cmd = [
        ffmpeg,
        "-y",
        "-i",
        str(path),
        "-map",
        "0:a:0",
        "-map_metadata",
        "0",
        "-ar",
        "44100",
        "-b:a",
        f"{quality}k",
        "-id3v2_version",
        "3",
    ]
    if normalize:
        cmd.extend(["-af", "loudnorm=I=-14:TP=-1.5:LRA=11"])
    cmd.append(str(tmp_path))

    creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0) if sys.platform == "win32" else 0
    proc = subprocess.run(
        cmd,
        capture_output=True,
        text=True,
        timeout=300,
        creationflags=creationflags,
    )
    if proc.returncode != 0 or not is_valid_audio_file(tmp_path):
        if tmp_path.exists():
            try:
                tmp_path.unlink()
            except OSError:
                pass
        err = (proc.stderr or "FFmpeg re-encode failed").strip().splitlines()
        raise RuntimeError(err[-1] if err else "FFmpeg re-encode failed")

    desired_stem = make_dvd_safe_name(clean_video_title(path.stem), max_len=64) if dvd_safe_name else path.stem
    target = path.with_name(f"{desired_stem}{out_ext}")
    if target.resolve() != path.resolve() and target.exists():
        target = _unique_path(path.parent, desired_stem, out_ext)

    try:
        tmp_path.replace(target)
    except PermissionError as exc:
        if tmp_path.exists():
            try:
                tmp_path.unlink()
            except OSError:
                pass
        raise RuntimeError(f"File is in use by another player: {path.name}") from exc
    if target.resolve() != path.resolve() and path.exists():
        try:
            path.unlink()
        except OSError:
            pass
    return target


if __name__ == "__main__":
    if len(sys.argv) < 2:
        video_url = input("Enter YouTube URL: ").strip()
    else:
        video_url = sys.argv[1].strip()

    if video_url:
        def _cli_progress(update: dict[str, Any]) -> None:
            stage = update.get("stage", "")
            pct = update.get("percent", 0)
            title = update.get("title", "")
            if stage == "downloading":
                print(
                    f"\rDownloading {pct:5.1f}%  {update.get('speed', '')}  {title[:48]}",
                    end="",
                    flush=True,
                )
            elif stage == "converting":
                print(
                    f"\rConverting... {title[:48]}                         ",
                    end="",
                    flush=True,
                )

        files = download_mp3(video_url, output_dir="downloads", progress_callback=_cli_progress)
        print()
        for item in files:
            print(
                f"Saved: downloads{os.sep}{item['filename']} ({_format_bytes(item['size_bytes'])})"
            )
