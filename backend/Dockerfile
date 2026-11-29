FROM python:3.11-slim

WORKDIR /app

# Install ffmpeg and nodejs (required for yt-dlp merging and YouTube JS challenge solving)
RUN apt-get update && apt-get install -y ffmpeg nodejs && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Ensure writable directory for SQLite DB & downloads (needed for Hugging Face non-root user 1000)
RUN mkdir -p /app/downloads && chmod -R 777 /app

EXPOSE 7860
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-7860}"]
