# Sonivex Local — YouTube to Audio + AI DJ

A fast, local YouTube-to-MP3 / M4A / WAV web app built with Python, FastAPI, `yt-dlp`, and FFmpeg, featuring a 2-column desktop workspace, sticky mini-player, and an agentic **AI DJ** assistant.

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
  - **Start / End Trim** (`SS`, `MM:SS`, `HH:MM:SS`).
  - **Cover Art & Metadata** embedding.
  - **Normalize volume** (FFmpeg `loudnorm` to `-14 LUFS`, `-1.5 dBTP`).
  - **SponsorBlock (music)** to automatically cut non-music intros/outros/talking.
- **Smart Duplicate Skipping & USB Safeguards**:
  - Skips duplicates by both YouTube video ID archive (`.sonivex_archive.txt`) and fuzzy filename matching (ignoring word order, punctuation, and tags like `lyrics` / `HD`, while keeping `Live`, `Remix`, `Acoustic`, and `Cover` variants separate).
  - Local-temp staging + `os.fsync` post-write verification when saving to removable USB drives.
  - Automatic **Corrupted** file detection, filter, and **Delete All Corrupted** bulk cleanup.
  - **Clean filenames** and **DVD-safe filenames** (plain ASCII, ≤ 64 chars) for older DVD/car players.
- **Saved Audio Library & Sticky Mini-Player**:
  - Recursive subfolder browsing with folder filter pills (`All`, `Root`, genre subfolders), live search, **`Newest` / `A–Z`** sort, live free disk space indicator, inline rename, `.zip` download, and **Open Folder**.
  - Sticky bottom mini-player with **Prev / Next** and **auto-play next** (works for both Saved Audio and Search Previews).
- **Power-user Extras**:
  - **Dark Mode** toggle, **Browser Cookies** (`Chrome` / `Edge` / `Firefox` / `Brave`), one-click **Update yt-dlp**, draggable **Send to Sonivex** browser bookmarklet, and **Keyboard Shortcuts** (`/` search, `Space` play/pause, `Shift+←/→` prev/next, `Esc` close).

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

### Option 1: Silent launcher (recommended on Windows)
Double-click `start_silent.vbs` to launch the server in the background (no console window) and open `http://127.0.0.1:8000`.
- Run `create_shortcut.bat` once to add a **Sonivex Local** shortcut to your Desktop.
- To stop the background server, click **Settings → Stop Server** in the web UI.

### Option 2: Console launcher (Windows)
Double-click `start.bat` to start the server in a terminal window and open `http://127.0.0.1:8000`.

### Option 3: Terminal
```powershell
.\.venv\Scripts\python.exe app.py
```
Then open [http://127.0.0.1:8000](http://127.0.0.1:8000).

### Option 4: CLI only
```powershell
.\.venv\Scripts\python.exe yt_to_mp3.py "https://www.youtube.com/watch?v=..."
```

## Project Files
- `app.py` — FastAPI server, background queue worker, SSE stream, audio preview proxy, settings, AI DJ route, and recursive library APIs
- `yt_to_mp3.py` — Core `yt-dlp` + FFmpeg converter, search, preview, stream resolver, SponsorBlock, `loudnorm` normalization, DVD-safe cleanup, fuzzy duplicate matcher, and USB staging verification
- `ai_agent.py` — Agentic AI DJ tool-calling engine (Google Gemini API & local Ollama)
- `static/` — Sonivex-inspired 2-column frontend (`index.html`, `styles.css`, `app.js`)
- `start_silent.vbs` / `start.bat` / `create_shortcut.bat` — Windows launchers and Desktop shortcut helper
- `requirements.txt` — Python dependencies (`fastapi`, `uvicorn`, `yt-dlp`, `imageio-ffmpeg`, `mutagen`)
