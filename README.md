# 🎬 iLoveDownload

> Download videos & audio from YouTube, Facebook, TikTok, Instagram, Twitter + 1000 more sites.

## 🚀 Quick Start

```bash
# 1. Go to backend folder
cd backend

# 2. Create virtual environment
python -m venv venv
venv\Scripts\activate      # Windows
# source venv/bin/activate # Mac/Linux

# 3. Install dependencies
pip install -r requirements.txt

# 4. Copy env file
copy .env.example .env

# 5. Run the server
uvicorn app.main:app --reload --port 8000
```

Then open: **http://localhost:8000**

## 🛠️ Tech Stack
- **Backend:** FastAPI + yt-dlp
- **Database:** SQLite (via SQLAlchemy)
- **Frontend:** Vanilla HTML/CSS/JS + TailwindCSS

## ⚠️ Requirements
- Python 3.10+
- ffmpeg installed (for MP3 conversion & video merging)
  - Windows: https://ffmpeg.org/download.html
  - Or: `choco install ffmpeg` / `winget install ffmpeg`

