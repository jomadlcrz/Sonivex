FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    HOST=0.0.0.0 \
    PORT=8000 \
    SONIVEX_RELOAD=0 \
    SONIVEX_DOWNLOADS_DIR=/data/downloads \
    SONIVEX_SETTINGS_PATH=/data/config/settings.json

# Install full FFmpeg (includes ffprobe for SponsorBlock & loudness normalization)
RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Optional: uncomment to bake in faster-whisper for local AI lyrics alignment (~150 MB)
# RUN pip install --no-cache-dir faster-whisper

COPY app.py yt_to_mp3.py ai_agent.py lyrics_aligner.py ./
COPY static ./static

RUN mkdir -p /data/downloads /data/config

EXPOSE 8000

CMD ["python", "app.py"]
