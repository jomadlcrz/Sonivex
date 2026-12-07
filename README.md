# Sonivex — Local YouTube to Audio + AI DJ

[![License: MIT](https://img.shields.io/badge/License-MIT-red.svg)](./LICENSE)
[![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Local--First-009688.svg)](https://fastapi.tiangolo.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](./docker-compose.yml)

A fast, self-hosted YouTube-to-MP3 / M4A / WAV web app built with Python, FastAPI, `yt-dlp`, FFmpeg, and `faster-whisper` — featuring **AI-aligned synced lyrics**, **SponsorBlock intro trimming**, an agentic **AI DJ** assistant, one-click verified **USB sync**, and a responsive Dark/Light player UI.

![Sonivex Dark Mode Desktop Workspace](docs/screenshots/desktop-dark.png)

| Full-Stage Synced Lyrics (Desktop) | Mobile Now Playing Sheet & Lyrics |
| :---: | :---: |
| ![Sonivex Full-Stage Synced Lyrics](docs/screenshots/lyrics-stage.png) | <img src="docs/screenshots/mobile-sheet.png" width="240" alt="Sonivex Mobile Now Playing Sheet" /> |

## Features
- **Search, Preview, or Paste**:
  - Paste any YouTube video or playlist link for an instant preview (thumbnail, title, channel, duration).
  - Type any song name directly into the main box to search YouTube and **stream-preview audio (`▶`)** before downloading.
- **Agentic AI DJ** (Google Gemini API or local offline **Ollama**):
  - Multi-turn chat memory with Markdown responses and transparent tool-execution logs.
  - Builds themed playlists, searches YouTube, picks the cleanest studio uploads, avoids existing duplicates, fixes ID3/MP4 Artist/Title/Genre/Year tags, cleans filenames, and organizes tracks into genre subfolders.
- **Real-time Background Queue**:
  - Queue multiple links back-to-back with live SSE progress, speed, ETA, stage badges, one-click **Retry** on failed jobs, toast notifications, and live browser tab progress.
- **Formats, Quality & Audio Processing**:
  - Output `MP3`, `M4A`, or `WAV` with selectable bitrate (`128` / `192` / `256` / `320` kbps).
  - **Visual Start / End Trim** dual-handle slider with instant **Preview Clip** (`SS`, `MM:SS`, `HH:MM:SS`).
  - **Cover Art & Metadata** embedding + automatic sidecar cover cache (`.sonivex_covers/`).
  - **Normalize volume** (FFmpeg `loudnorm` to `-14 LUFS`, `-1.5 dBTP`) and **Fix & Normalize Library** (batch re-encode to `44.1 kHz`, `ID3v2.3`, `-14 LUFS`, skips already-normalized tracks, with live progress & **Cancel**).
  - **SponsorBlock (music)** to automatically cut non-music intros/outros/talking.
- **Smart Duplicate Skipping & One-Click USB Sync**:
  - Skips duplicates by YouTube video ID archive (`.sonivex_archive.txt`, automatically pruned when tracks are deleted) and word-accurate filename matching (handles `4K`/`HD`/`Remastered` combos while keeping `Live`, `Remix`, `Acoustic`, `Cover`, `Session`, `Acapella`, and `Vol 1/2` variants separate), plus **Download Anyway** override on skipped jobs.
  - **One-Click USB Sync & Safely Eject** with live plug/unplug detection, live diff preview (new tracks + bytes ready to sync), free-space pre-check, local-temp staging, and `os.fsync` zero-byte verification.
  - Automatic **Corrupted** file detection, filter, and **Delete All Corrupted** bulk cleanup.
  - **Clean filenames** and **DVD-safe filenames** (plain ASCII, ≤ 64 chars) for older DVD/car players.
- **Saved Audio Library, 3-Zone Player & Synced Lyrics**:
  - Recursive subfolder browsing with folder filter pills (`All`, `Root`, genre subfolders), live search, **`Newest` / `A–Z`** sort, live free disk space indicator, inline 2-row rename, **Select Mode** (bulk **Move**, **ZIP**, **Delete**), `.zip` download, and **Open Folder**.
  - Compact 3-zone desktop player bar (Cover + Title · Transport + Scrubber · Lyrics + inline Volume + Close) with **Shuffle**, **Repeat**, **Remember Last Played Track**, and **Media Session** lock-screen controls on mobile LAN.
  - **Synced Lyrics (LRCLIB + SponsorBlock + Local AI Audio Alignment)**: 60fps auto-scrolling lyrics with tap-any-line-to-seek, floating **`Sync`** pill when manually scrolled, offline `.sonivex_lyrics/` cache, instant YouTube preview lyrics with SponsorBlock intro-offset + background AI stream alignment (including language-agnostic vocal-onset alignment for Tagalog/OPM and non-English tracks), full-stage desktop view with 3s auto-hide immersive mode, and inline + full-screen mobile sheet lyrics.
- **Fully Dynamic & Accessible UI (WCAG 2.1 AA)**:
  - Live SSE updates (`/api/live/events`) for Saved Audio folder changes, USB plug/unplug, `settings.json` sync, CSS hot-swap, and auto-reload.
  - **Dark & Light Mode** (consistent 3-tier border hierarchy), unsaved-changes guard & styled confirmation modals with LIFO `Esc` + dynamic `z-index` stacking, responsive breakpoint auto-cleanup, **Browser Cookies**, one-click **Update yt-dlp**, draggable **Send to Sonivex** bookmarklet, and **Keyboard Shortcuts** (`/` search, `Space` play/pause, `Shift+←/→` prev/next, `L` lyrics, `Ctrl+/` shortcuts, `Esc` LIFO close).

## Setup on a New PC

### 1. Prerequisites
- **Python 3.10+** (added to PATH)
- **Optional (unlocks SponsorBlock):** Full FFmpeg + `ffprobe` (bundled `imageio-ffmpeg` works for everything else, but does not include `ffprobe`):
  ```powershell
  winget install --id Gyan.FFmpeg.Essentials -e
  ```

### 2. Install Python Dependencies
Double-click `start.bat` (creates `.venv` and installs `requirements.txt` automatically), or run manually:
```powershell
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
```

### 3. Optional Setup Inside the App
- **AI DJ:** Open **Settings → AI DJ Assistant** and add a free Gemini API key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey) (or switch to **Local Ollama**).
- **Desktop Shortcut:** Run `create_shortcut.bat` once to place a **Sonivex Local** shortcut (with the waveform icon) on your Desktop.

## Quick Start

### Option 1: Docker (Linux / macOS / Windows — Self-Hosted)
```bash
git clone https://github.com/jomadlcrz/Sonivex.git
cd Sonivex
docker compose up -d
```
Then open [http://localhost:8000](http://localhost:8000). Audio files persist in `./downloads` and settings persist in `./config/settings.json`.

### Option 2: Silent launcher (recommended on Windows)
Double-click `start_silent.vbs` to launch the server in the background (no console window) and open `http://127.0.0.1:8000`.
- Run `create_shortcut.bat` once to add a **Sonivex Local** shortcut to your Desktop.
- To stop the background server, click **Settings → Stop Server** in the web UI.

### Option 3: Console launcher (Windows)
Double-click `start.bat` to start the server in a terminal window and open `http://127.0.0.1:8000`.

### Option 4: Terminal (Any OS)
```powershell
.\.venv\Scripts\python.exe app.py
```
Then open [http://127.0.0.1:8000](http://127.0.0.1:8000).

### Option 5: CLI only
```powershell
.\.venv\Scripts\python.exe yt_to_mp3.py "https://www.youtube.com/watch?v=..."
```

## Project Files
- `app.py` — FastAPI server, background queue worker, live SSE streams (`/api/queue/events`, `/api/live/events`), audio preview proxy, synced lyrics API, settings, AI DJ route, USB sync/diff/eject, and bulk library APIs
- `yt_to_mp3.py` — Core `yt-dlp` + FFmpeg converter, search, preview, stream resolver, SponsorBlock, `loudnorm` normalization, DVD-safe cleanup, duplicate matcher, archive pruning, and USB sync/eject helpers
- `lyrics_aligner.py` — Local `faster-whisper` audio-to-lyrics forced alignment engine (optional; gracefully falls back to LRCLIB if not installed)
- `ai_agent.py` — Agentic AI DJ tool-calling engine (Google Gemini API & local Ollama)
- `static/` — Responsive Light/Dark WCAG 2.1 AA frontend (`index.html`, `styles.css`, `app.js`)
- `start_silent.vbs` / `start.bat` / `create_shortcut.bat` — Windows launchers and Desktop shortcut helper
- `requirements.txt` — Core Python dependencies (`fastapi`, `uvicorn`, `yt-dlp`, `imageio-ffmpeg`, `mutagen`; optional `faster-whisper` for local AI lyrics alignment)

- `Dockerfile` / `docker-compose.yml` — One-command containerized deployment with full FFmpeg + `ffprobe`
- `LICENSE` — MIT License

## Disclaimer
Sonivex is intended strictly for personal, offline archiving of audio you have the right or permission to download. Please respect YouTube's Terms of Service and copyright laws in your region.

## License
Released under the [MIT License](./LICENSE).

---
Built by [Jomz](https://github.com/jomadlcrz)
