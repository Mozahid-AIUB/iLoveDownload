# iLoveDownload

> Free, safe URL-to-video & MP3 downloader supporting YouTube, Facebook, TikTok, Instagram, X, and 1000+ platforms.

## Live URLs

- **Web App (Vercel):** https://ilovedownload.asf.run
- **Backend API (Hugging Face Spaces):** https://mozahid343-ilovedownload-api.hf.space

## Tech Stack

- **Frontend (`frontend-next/`):** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Backend (`backend/`):** FastAPI, SQLAlchemy, yt-dlp (with optional RapidAPI fallback)
- **Database:** SQLite (`iloveDL.db`) locally, Neon PostgreSQL in production

## Run Locally

### 1. Backend (`http://localhost:8000`)

```bash
cd backend
python -m venv venv
venv\Scripts\activate      # Windows
# source venv/bin/activate # Mac/Linux
pip install -r requirements.txt
copy .env.example .env     # or: cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (`http://localhost:3000`)

Next.js rewrites `/api/*` requests to `http://localhost:8000/api/*` by default in dev:

```bash
cd frontend-next
npm install
npm run dev
```

Open **http://localhost:3000**.

## Requirements

- **Node.js** 20.9+ (for `frontend-next/`) and **Python** 3.10+ (for `backend/`)
- **ffmpeg** installed on your system (used for MP3 conversion and HD video/audio merging)
  - Windows: `winget install ffmpeg` or `choco install ffmpeg`

## More Docs

- Full deployment architecture, environment variables, and changelog: [docs/PROJECT_HANDOFF.md](docs/PROJECT_HANDOFF.md)
- Project roadmap: [docs/MASTER.md](docs/MASTER.md)
