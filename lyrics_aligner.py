"""Custom local audio-to-lyrics forced alignment engine using faster-whisper.

Takes accurate lyric text (e.g. from LRCLIB) and aligns every line directly to the
actual MP3 vocal waveform using word-level timestamps + monotonic sequence matching.
Gracefully degrades if faster-whisper is not installed.
"""

from __future__ import annotations

import difflib
import os
import re
import subprocess
import threading
import unicodedata
from pathlib import Path
from typing import Any

from yt_to_mp3 import get_ffmpeg_path

_MODEL_LOCK = threading.Lock()
_WHISPER_MODEL: Any = None
_MODEL_NAME = os.environ.get("SONIVEX_WHISPER_MODEL", "tiny")
_TOKEN_RE = re.compile(r"[a-z0-9']+")


def is_aligner_available() -> bool:
    try:
        import faster_whisper  # noqa: F401
        return True
    except Exception:
        return False


def _get_model() -> Any:
    global _WHISPER_MODEL
    if _WHISPER_MODEL is not None:
        return _WHISPER_MODEL
    from faster_whisper import WhisperModel

    threads = max(2, (os.cpu_count() or 4) // 2)
    _WHISPER_MODEL = WhisperModel(
        _MODEL_NAME,
        device="cpu",
        compute_type="int8",
        cpu_threads=threads,
    )
    return _WHISPER_MODEL


def _norm_tokens(text: str) -> list[str]:
    norm = unicodedata.normalize("NFKD", text or "").encode("ascii", "ignore").decode("ascii").lower()
    return _TOKEN_RE.findall(norm)


def _line_similarity(target_tokens: list[str], window_tokens: list[str]) -> float:
    if not target_tokens or not window_tokens:
        return 0.0
    t_str = " ".join(target_tokens)
    w_str = " ".join(window_tokens)
    seq_ratio = difflib.SequenceMatcher(None, t_str, w_str).ratio()
    t_set = set(target_tokens)
    w_set = set(window_tokens)
    overlap = len(t_set & w_set) / max(1, len(t_set))
    # First-word anchor bonus (crucial for accurate line start time)
    start_bonus = 0.12 if (window_tokens[0] == target_tokens[0] or difflib.SequenceMatcher(None, window_tokens[0], target_tokens[0]).ratio() >= 0.78) else 0.0
    return min(1.0, 0.55 * seq_ratio + 0.35 * overlap + start_bonus)


def _align_lines_to_words(
    lyric_lines: list[dict[str, Any]],
    words: list[tuple[float, float, str]],
    audio_duration: float,
) -> list[dict[str, Any]]:
    """Monotonically align lyric lines to Whisper word timestamps and interpolate gaps."""
    n_lines = len(lyric_lines)
    n_words = len(words)
    if n_lines == 0 or n_words == 0:
        return lyric_lines

    anchors: dict[int, float] = {}
    cursor = 0

    for idx, item in enumerate(lyric_lines):
        tokens = _norm_tokens(item.get("text", ""))
        if not tokens:
            continue
        win_len = max(1, len(tokens))
        # Search forward within a generous window so repeated choruses match in order
        remaining_lines = max(1, n_lines - idx)
        avg_words_per_line = max(4, (n_words - cursor) // remaining_lines)
        search_span = min(n_words - cursor, max(45, avg_words_per_line * 6))
        if search_span <= 0:
            break

        best_score = 0.0
        best_pos = -1
        best_end = cursor

        for start_j in range(cursor, min(n_words, cursor + search_span)):
            end_j = min(n_words, start_j + win_len)
            cand_tokens = [w[2] for w in words[start_j:end_j]]
            score = _line_similarity(tokens, cand_tokens)
            # Prefer earlier monotonic match when choruses repeat
            dist_penalty = ((start_j - cursor) / max(1, search_span)) * 0.18
            adj_score = score - dist_penalty
            if adj_score > best_score:
                best_score = adj_score
                best_pos = start_j
                best_end = min(n_words, start_j + win_len)

        if best_pos >= 0 and best_score >= 0.44:
            anchors[idx] = round(words[best_pos][0], 2)
            cursor = max(cursor + 1, best_end)

    if len(anchors) < max(2, int(n_lines * 0.15)):
        # Too few vocal anchors (e.g. heavy instrumental/language mismatch) — keep original if synced
        if all(item.get("time") is not None for item in lyric_lines):
            return lyric_lines

    # Interpolate any unanchored lines smoothly between anchored neighbors
    aligned: list[dict[str, Any]] = []
    anchor_indices = sorted(anchors.keys())
    has_orig_times = all(isinstance(item.get("time"), (int, float)) for item in lyric_lines)

    for idx, item in enumerate(lyric_lines):
        if idx in anchors:
            t = anchors[idx]
        else:
            prev_i = max((a for a in anchor_indices if a < idx), default=None)
            next_i = min((a for a in anchor_indices if a > idx), default=None)
            if prev_i is not None and next_i is not None:
                if has_orig_times and lyric_lines[next_i]["time"] > lyric_lines[prev_i]["time"]:
                    frac = (lyric_lines[idx]["time"] - lyric_lines[prev_i]["time"]) / (
                        lyric_lines[next_i]["time"] - lyric_lines[prev_i]["time"]
                    )
                else:
                    frac = (idx - prev_i) / (next_i - prev_i)
                t = anchors[prev_i] + frac * (anchors[next_i] - anchors[prev_i])
            elif prev_i is not None:
                if has_orig_times:
                    t = anchors[prev_i] + max(0.2, lyric_lines[idx]["time"] - lyric_lines[prev_i]["time"])
                else:
                    t = anchors[prev_i] + (idx - prev_i) * 2.5
            elif next_i is not None:
                if has_orig_times:
                    t = max(0.0, anchors[next_i] - max(0.2, lyric_lines[next_i]["time"] - lyric_lines[idx]["time"]))
                else:
                    t = max(0.0, anchors[next_i] - (next_i - idx) * 2.5)
            else:
                t = float(item.get("time") or (idx * 3.0))
            if audio_duration > 0:
                t = min(audio_duration, max(0.0, t))
            t = round(t, 2)

        # Enforce strict monotonic non-decreasing timestamps
        if aligned and t < aligned[-1]["time"]:
            t = aligned[-1]["time"]
        aligned.append({"time": t, "text": item.get("text", "")})

    return aligned


def _decode_audio_16k_mono(
    audio_source: Path | str,
    start_seconds: float = 0.0,
    max_seconds: int = 0,
    http_headers: dict[str, str] | None = None,
) -> Any:
    """Decode local audio file or HTTP audio stream slice to 16 kHz mono float32 numpy array via FFmpeg."""
    import numpy as np

    ffmpeg = get_ffmpeg_path() or "ffmpeg"
    creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
    src_str = str(audio_source)
    is_http = src_str.startswith(("http://", "https://"))
    cmd = [
        ffmpeg,
        "-nostdin",
        "-threads",
        "0",
    ]
    if is_http:
        cmd.extend(["-reconnect", "1", "-reconnect_streamed", "1", "-reconnect_delay_max", "2"])
        if http_headers:
            hdr_lines = "".join(f"{k}: {v}\r\n" for k, v in http_headers.items() if k and v)
            if hdr_lines:
                cmd.extend(["-headers", hdr_lines])
    if start_seconds > 0:
        cmd.extend(["-ss", f"{start_seconds:.2f}"])
    cmd.extend(["-i", src_str])
    if max_seconds > 0:
        cmd.extend(["-t", str(max_seconds)])
    cmd.extend([
        "-f",
        "f32le",
        "-ac",
        "1",
        "-acodec",
        "pcm_f32le",
        "-ar",
        "16000",
        "-",
    ])
    proc = subprocess.run(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        creationflags=creationflags,
        timeout=45 if is_http else 120,
        check=True,
    )
    return np.frombuffer(proc.stdout, dtype=np.float32).copy()


def _estimate_vocal_offset(
    lyric_lines: list[dict[str, Any]],
    words: list[tuple[float, float, str]],
    window_start: float,
    window_end: float,
) -> float | None:
    """Compute median (actual_vocal_time - lrc_time) across lines inside the vocal window."""
    early_lines = [
        item for item in lyric_lines
        if isinstance(item.get("time"), (int, float))
        and (window_start - 15.0) <= item["time"] <= (window_end - 3.0)
        and len(_norm_tokens(item.get("text", ""))) >= 2
    ]
    if not early_lines or not words:
        return None

    deltas: list[float] = []
    n_words = len(words)
    cursor = 0

    for item in early_lines[:16]:
        tokens = _norm_tokens(item["text"])
        win_len = len(tokens)
        best_score = 0.0
        best_pos = -1
        for start_j in range(cursor, n_words):
            end_j = min(n_words, start_j + win_len)
            cand_tokens = [w[2] for w in words[start_j:end_j]]
            score = _line_similarity(tokens, cand_tokens)
            # Only consider plausible offsets within +-20 seconds
            delta = words[start_j][0] - float(item["time"])
            if abs(delta) > 20.0:
                continue
            if score > best_score:
                best_score = score
                best_pos = start_j
        if best_pos >= 0 and best_score >= 0.44:
            deltas.append(words[best_pos][0] - float(item["time"]))
            cursor = max(cursor + 1, best_pos + max(1, win_len - 1))

    if not deltas:
        return None
    deltas.sort()
    mid = len(deltas) // 2
    median_delta = deltas[mid] if len(deltas) % 2 == 1 else (deltas[mid - 1] + deltas[mid]) / 2.0
    return round(median_delta, 2)


def align_lyrics_to_audio(
    audio_path: Path | str,
    lyric_lines: list[dict[str, Any]] | None = None,
    plain_lyrics: str = "",
    http_headers: dict[str, str] | None = None,
) -> list[dict[str, Any]]:
    """Align lyrics to actual MP3 or HTTP audio stream vocal timing.

    - If LRCLIB already provides synced lines: seeks to 20s before the first vocal line
      and scans a 65s vocal window (~3-5s on CPU) to measure the exact vocal offset
      even on songs with long instrumental intros.
    - If only plain lyrics (or none) exist: aligns across the full track.
    """
    has_synced = bool(lyric_lines and all(isinstance(x.get("time"), (int, float)) for x in lyric_lines))
    seek_start = 0.0
    scan_secs = 0
    if has_synced and lyric_lines:
        first_vocal_t = next(
            (float(item["time"]) for item in lyric_lines if len(_norm_tokens(str(item.get("text") or ""))) >= 2),
            float(lyric_lines[0]["time"]),
        )
        seek_start = max(0.0, first_vocal_t - 12.0)
        scan_secs = 36

    audio_pcm = _decode_audio_16k_mono(
        audio_path,
        start_seconds=seek_start,
        max_seconds=scan_secs,
        http_headers=http_headers,
    )

    with _MODEL_LOCK:
        model = _get_model()
        segments, info = model.transcribe(
            audio_pcm,
            beam_size=1,
            word_timestamps=True,
            vad_filter=False,
            condition_on_previous_text=False,
        )

        words: list[tuple[float, float, str]] = []
        fallback_segments: list[dict[str, Any]] = []
        first_vocal_seg_start: float | None = None
        for seg in segments:
            seg_text = (seg.text or "").strip()
            seg_start = round(float(seg.start) + seek_start, 2)
            no_speech = float(getattr(seg, "no_speech_prob", 0.0) or 0.0)
            if seg_text:
                fallback_segments.append({"time": seg_start, "text": seg_text})
                if (
                    first_vocal_seg_start is None
                    and no_speech < 0.72
                    and len(_norm_tokens(seg_text)) >= 2
                ):
                    first_vocal_seg_start = seg_start
            for w in seg.words or []:
                for tok in _norm_tokens(w.word or ""):
                    words.append((float(w.start) + seek_start, float(w.end) + seek_start, tok))

        duration = float(getattr(info, "duration", 0.0) or 0.0)

    if has_synced and lyric_lines:
        clean_lines = [
            {"time": float(item["time"]), "text": str(item.get("text") or "").strip()}
            for item in lyric_lines
            if str(item.get("text") or "").strip()
        ]
        delta = _estimate_vocal_offset(clean_lines, words, seek_start, seek_start + float(scan_secs))
        # Language-agnostic vocal-onset fallback (helps Tagalog / non-English singing when word matching finds no delta)
        if delta is None and first_vocal_seg_start is not None and clean_lines:
            first_lrc_t = next(
                (float(item["time"]) for item in clean_lines if len(_norm_tokens(item["text"])) >= 2),
                float(clean_lines[0]["time"]),
            )
            onset_delta = round(first_vocal_seg_start - first_lrc_t, 2)
            if 0.4 <= abs(onset_delta) <= 12.0:
                delta = onset_delta
        if delta is not None and abs(delta) >= 0.15:
            return [
                {"time": round(max(0.0, item["time"] + delta), 2), "text": item["text"]}
                for item in clean_lines
            ]
        return clean_lines

    targets: list[dict[str, Any]] = []
    if plain_lyrics:
        targets = [
            {"time": None, "text": ln.strip()}
            for ln in plain_lyrics.splitlines()
            if ln.strip()
        ]

    if not targets:
        return fallback_segments
    if not words:
        return targets
    return _align_lines_to_words(targets, words, duration)
