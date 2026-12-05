# Sonivex Local — YouTube to Audio

A fast, local YouTube-to-MP3 / M4A / WAV web app built with Python, FastAPI, `yt-dlp`, and FFmpeg, styled after [Sonivex](https://github.com/jomadlcrz/Sonivex).

## Features
- **Search or Paste**: Paste any YouTube video or playlist link for an instant preview (thumbnail, title, duration), or type a song name directly in the box to search YouTube without leaving the page.
- **Real-time Background Queue**: Queue multiple links back-to-back while earlier ones convert, with live SSE progress, speed, ETA, stage badges, toast notifications, and live browser tab progress.
- **Formats & Quality**: Output `MP3`, `M4A`, or `WAV`, with selectable bitrate (`128` / `192` / `256` / `320` kbps).
- **Start / End Trim**: Clip any section by timestamp (`SS`, `MM:SS`, `HH:MM:SS`).
- **Cover Art & Metadata**: Embeds YouTube thumbnails and ID3/audio metadata automatically.
- **Smart Duplicate Skipping**: Skips duplicates by both YouTube video ID archive (`.sonivex_archive.txt`) and fuzzy filename matching (ignoring word order, punctuation, and tags like `lyrics` / `HD` while keeping `Live`, `Remix`, `Acoustic`, and `Cover` variants separate).
- **Audio & Download Settings**:
  - Custom save folder with native Windows **Browse** folder picker (persisted in `settings.json`)
  - **Clean filenames** (strips clutter like `(Official Music Video)`, `[Lyrics]`, `(HD)`)
  - **SponsorBlock (music)** (automatically cuts non-music intros, outros, and talking segments)
  - **Normalize volume** (FFmpeg `loudnorm` to `-14 LUFS`)
  - **Browser cookies** (`Chrome` / `Edge` / `Firefox` / `Brave`) for private playlists or age-restricted videos
  - **Clear Archive** & **Stop Server** controls
- **Saved Audio Library**: Live search/filter, inline audio player, inline rename, individual download, `.zip` bulk download, delete, and one-click **Open Folder**.
- **Dark Mode, Bookmarklet & Updater**: Header dark mode toggle, draggable **Send to Sonivex** browser bookmarklet, and one-click **Update yt-dlp** in the top banner.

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
- `app.py` — FastAPI server, background queue worker, SSE stream, settings, and library APIs
- `yt_to_mp3.py` — Core `yt-dlp` + FFmpeg converter, search, preview, SponsorBlock, normalization, and fuzzy duplicate matcher
- `static/` — Sonivex-inspired frontend (`index.html`, `styles.css`, `app.js`)
- `start_silent.vbs` / `start.bat` / `create_shortcut.bat` — Windows launchers and Desktop shortcut helper
- `requirements.txt` — Python dependencies (`fastapi`, `uvicorn`, `yt-dlp`, `imageio-ffmpeg`, `mutagen`)
