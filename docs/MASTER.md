# 🚀 iLoveDownload — Master Project Document

> A powerful, simple, and beautiful download manager supporting YouTube, Facebook, TikTok, Instagram, Twitter, and 1000+ sites.

---

## 🎯 Project Goal

Build a **web-based download manager** where users can:
- Paste any URL from social media or the web
- Choose format (MP4 HD, MP4 SD, MP3, WebM, etc.)
- Download directly with a progress bar
- View download history

---

## 🛠️ Tech Stack

| Layer | Technology | Why |
|---|---|---|
| **Backend** | FastAPI (Python) | Async, fast, WebSocket support |
| **Download Engine** | yt-dlp | 1000+ sites, MP4/MP3/all formats |
| **Task Queue** | FastAPI BackgroundTasks (v1) → Celery+Redis (v2) | Async downloads |
| **Database** | SQLite (dev) → PostgreSQL (prod) | Download history |
| **ORM** | SQLAlchemy + Alembic | DB management |
| **Frontend** | Vanilla HTML/CSS/JS | Simple, no framework needed |
| **Styling** | TailwindCSS CDN | Beautiful minimal UI |
| **Containerization** | Docker + Docker Compose | Easy deployment |

---

## 🌐 Supported Platforms

- ✅ YouTube (MP4 HD/SD/4K, MP3, Shorts)
- ✅ Facebook (Videos, Reels)
- ✅ TikTok (With/Without watermark)
- ✅ Instagram (Posts, Reels, Stories)
- ✅ Twitter / X (Videos, GIFs)
- ✅ Vimeo
- ✅ Dailymotion
- ✅ SoundCloud (MP3)
- ✅ Reddit (Videos)
- ✅ 1000+ sites via yt-dlp

---

## 📁 Folder Structure

```
iLoveDownload/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app entry point
│   │   ├── api/
│   │   │   └── routes/
│   │   │       ├── download.py      # Download endpoints
│   │   │       ├── history.py       # History endpoints
│   │   │       └── settings.py      # Settings endpoints
│   │   ├── core/
│   │   │   ├── config.py            # App configuration
│   │   │   ├── downloader.py        # yt-dlp wrapper
│   │   │   └── tasks.py             # Background tasks
│   │   ├── models/
│   │   │   └── download.py          # SQLAlchemy models
│   │   ├── schemas/
│   │   │   └── download.py          # Pydantic schemas
│   │   ├── services/
│   │   │   └── ytdlp_service.py     # yt-dlp service layer
│   │   └── utils/
│   │       └── helpers.py           # Helper functions
│   ├── downloads/                   # Downloaded files stored here
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── index.html                   # Main UI page
│   ├── css/style.css                # Custom styles
│   ├── js/app.js                    # Frontend logic
│   └── assets/icons/
├── docs/
│   └── MASTER.md                    # This file
├── .gitignore
├── README.md
└── docker-compose.yml
```

---

## 🔌 API Endpoints (Planned)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/download/info` | Get video info + available formats |
| `POST` | `/api/download/start` | Start download |
| `GET` | `/api/download/status/{id}` | Check download progress |
| `GET` | `/api/download/file/{id}` | Serve/stream the downloaded file |
| `GET` | `/api/history` | Get download history |
| `DELETE` | `/api/history/{id}` | Delete from history |
| `WS` | `/ws/progress/{id}` | Real-time progress via WebSocket |

---

## 🎨 UI/UX Plan

```
┌─────────────────────────────────────┐
│  🎬  iLoveDownload                  │
│─────────────────────────────────────│
│  [ Paste URL here...          ] [Go] │
│─────────────────────────────────────│
│  Format: [MP4 HD ▼]  Quality: [1080p]│
│  [🔽 Download Now]                   │
│─────────────────────────────────────│
│  ████████░░░░░  65%  12.3 MB/s       │
│─────────────────────────────────────│
│  📋 Recent Downloads                 │
│  ▶ video_title.mp4   ✅ Done  [⬇]   │
│  ▶ song_name.mp3     ✅ Done  [⬇]   │
└─────────────────────────────────────┘
```

---

## ✅ TO-DO LIST

### ✅ Phase 1 — Project Setup *(DONE — 2026-11-28)*
- [x] Initialize Git repository
- [x] Create Python virtual environment  ← **next step for user**
- [x] Install dependencies (`requirements.txt` ready)
- [x] Setup `.env.example` configuration
- [x] Setup Docker & `docker-compose.yml` + `Dockerfile`

### ✅ Phase 2 — Backend Core *(DONE — 2026-11-28)*
- [x] Create FastAPI app (`main.py`) with CORS + static file serving
- [x] Configure CORS middleware
- [x] Setup SQLite database with SQLAlchemy (`core/database.py`)
- [x] Create `Download` model — id, url, title, format, status, file_path, progress, timestamps
- [x] Build `ytdlp_service.py` — info extraction + format ladder (MP3, 4K→240p)
- [x] Build `downloader.py` — thread-based async download + in-memory progress store
- [x] Implement background thread for non-blocking downloading

### ✅ Phase 3 — API Routes *(DONE — 2026-11-28)*
- [x] `POST /api/download/info` — fetch video info & formats
- [x] `POST /api/download/start` — trigger download in background thread
- [x] `GET /api/download/status/{id}` — polling progress endpoint
- [x] `WebSocket /api/download/ws/{id}` — real-time progress
- [x] `GET /api/download/file/{id}` — serve file to browser
- [x] `GET /api/history/` — list all downloads (last 100)
- [x] `DELETE /api/history/{id}` — remove single entry
- [x] `DELETE /api/history/` — clear all history
- [x] `GET /api/settings/` — app config info
- [x] `GET /api/docs` — Swagger UI auto-generated

### ✅ Phase 4 — Frontend UI *(DONE & UPGRADED — 2026-11-29)*
- [x] Migrated from Vanilla HTML/JS to **Next.js 16 App Router + TypeScript + TailwindCSS v4** (`frontend-next/`)
- [x] Executive Ivory & Royal Indigo UI + Official Brand Vector Icons + `lucide-react`
- [x] URL input + Paste/Clear buttons + Enter-key support
- [x] Format selector dropdown (auto-populated from `/info` API)
- [x] Auto-download on completion + animated progress bar
- [x] Download history table + Live Real-Time & Persistent Visitor Stats (`LiveStats.tsx` + `stats.py`)
- [x] Virus-Free & Auto Safety Check UX + Mozahid Software footer branding
- [x] World-Class SEO & AI Search GEO (`/sitemap.xml`, `/robots.txt`, `/llms.txt`, JSON-LD, GA4)

### 🔵 Phase 5 — Features & Polish
- [ ] Support batch URLs (multiple at once)
- [ ] Download queue management (pause/resume/cancel)
- [x] Auto-detect format from URL (dedicated `/mp3-downloader` & platform pages)
- [x] Thumbnail preview before download (with duration overlay)
- [ ] File size estimation
- [ ] Dark/Light mode toggle

### ✅ Phase 6 — Deployment & Production *(LIVE — 2026-11-29)*
- [x] Backend deployed on Hugging Face Spaces (`https://mozahid343-ilovedownload-api.hf.space`)
- [x] Frontend deployed on Vercel + Custom Domain (`https://ilovedownload.asf.run`)
- [x] Neon PostgreSQL persistence support (`DATABASE_URL`)
- [x] Google Analytics 4 + Google Search Console verified & `/sitemap.xml` submitted
- [x] Full handoff documentation created: see [PROJECT_HANDOFF.md](./PROJECT_HANDOFF.md)
- [ ] Write unit tests & API integration tests (`backend/tests/`)

---

## 📦 Key Dependencies

```txt
fastapi
uvicorn[standard]
yt-dlp
sqlalchemy
alembic
python-dotenv
aiofiles
websockets
pydantic
httpx
```

---

## ⚠️ Important Notes

> [!IMPORTANT]
> `yt-dlp` must be kept updated regularly as sites change their APIs.
> Run: `pip install -U yt-dlp` periodically.

> [!WARNING]
> Downloading copyrighted content may violate Terms of Service of platforms.
> This tool is for personal/educational use only.

> [!TIP]
> Use `ffmpeg` alongside yt-dlp for format conversion (MP4 merge, MP3 extraction).
> Install separately: https://ffmpeg.org/download.html

---

## 🗓️ Timeline (Estimated)

| Phase | Tasks | Estimated Time |
|---|---|---|
| Phase 1 | Setup | 1 day |
| Phase 2 | Backend Core | 3-4 days |
| Phase 3 | API Routes | 2-3 days |
| Phase 4 | Frontend UI | 2-3 days |
| Phase 5 | Features | 3-5 days |
| Phase 6 | Testing & Deploy | 2-3 days |
| **Total** | | **~2-3 weeks** |

---

*Last Updated: 2026-11-28*
*Project: iLoveDownload v1.0*

