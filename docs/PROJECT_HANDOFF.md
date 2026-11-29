# 📘 iLoveDownload — Complete Project Handoff & Changelog

> Everything built, configured, and deployed for **iLoveDownload** — ready as a reference for future updates and maintenance.

---

## 🌐 Live Production Architecture

| Component | Platform | URL / Identifier | Notes |
|---|---|---|---|
| **Frontend + Domain** | Vercel (`i-love-download`) | https://ilovedownload.asf.run | Root Directory: `frontend-next` |
| **Backend API** | Hugging Face Spaces (`Gradio` SDK) | https://mozahid343-ilovedownload-api.hf.space | Entry: `backend/space_app.py` (port `7860`) |
| **Database** | Neon PostgreSQL | Secret `DATABASE_URL` on HF Space | Falls back to local SQLite (`iloveDL.db`) in dev |
| **Source Repo** | GitHub (`main` branch) | https://github.com/Mozahid-AIUB/iLoveDownload | Auto-deploys Vercel on push |
| **Analytics** | Google Analytics 4 (GA4) | `NEXT_PUBLIC_GA_ID` (`G-3JCEF4DVTE`) | Script placed inside `<head>` |
| **Search Indexing** | Google Search Console | `https://ilovedownload.asf.run/` | Verified; `/sitemap.xml` submitted (6 pages) |

---

## ✨ Extra Features & Upgrades Built (Beyond Initial Plan)

### 1. Next.js 16 SEO-First Frontend (`frontend-next/`)
Replaced the initial Vanilla HTML/CSS/JS `frontend/` folder with a production **Next.js App Router + TypeScript + TailwindCSS v4** application:
- **Pages:**
  - `/` (`app/page.tsx`) — All-in-one URL to Video & Audio Downloader
  - `/youtube-downloader` — YouTube HD MP4 & MP3 Downloader
  - `/facebook-downloader` — Facebook Videos & Reels Downloader
  - `/tiktok-downloader` — TikTok No-Watermark Downloader
  - `/instagram-downloader` — Instagram Reels & Video Downloader
  - `/mp3-downloader` — 192kbps MP3 Audio Converter
  - `/history` — Download History Manager (`noindex` for SEO)

### 2. Executive Ivory & Royal Indigo UI (`globals.css`, `Navbar.tsx`, `BrandIcons.tsx`)
- **Color Palette:** Warm Ivory (`#FBFBFA`), Pure White cards (`#FFFFFF`), Warm Mist borders (`#EAE9E2`), Carbon Black typography (`#111110`), Linear Indigo (`#4F46E5`) & Sapphire (`#2563EB`) action accents, Emerald (`#059669`) trust indicators.
- **Icons:** Official brand vector SVGs (`YouTubeIcon`, `FacebookIcon`, `TikTokIcon`, `InstagramIcon`) in `components/BrandIcons.tsx` + `lucide-react` UI icons.
- **UX Polish:**
  - Spotlight URL paste box with one-click **Paste** and **Clear (`X`)** buttons.
  - Video thumbnail preview with duration overlay badge.
  - Auto-triggered browser download on completion + backup "Save File Again" button.
  - `Powered by Mozahid Software` ([mozahidulislam.pro.bd](https://mozahidulislam.pro.bd/)) footer branding.

### 3. Virus-Free & Auto Safety Check UX
- Obsidian top security banner (`100% Virus-Free & Safe · Auto Safety Check · Zero Popups · Zero Malware`).
- Safety strip inside `Downloader.tsx` highlighting clean MP4/MP3 media streams only and zero executables.
- Post-download safety verification confirmation badge.

### 4. Persistent Real-Time & Total Visitor Analytics (`stats.py`, `LiveStats.tsx`)
- **Backend (`backend/app/api/routes/stats.py`):**
  - `visitors` table (`client_id`, `first_seen`, `last_seen`) persisted in PostgreSQL/SQLite.
  - `live_users`: active sessions within `45` seconds (`ACTIVE_TTL_SECONDS = 45`).
  - `total_users`: total unique `client_id` rows.
  - `total_downloads`: completed downloads (`Download.status == "done"`).
  - Server-side `BOT_UA_RE` filter skips counting bots/crawlers/curl/uptime monitors.
- **Frontend (`frontend-next/components/LiveStats.tsx`):**
  - `15s` heartbeat using persistent `localStorage` UUID (`ilovedl_client_id`).
  - Client-side `isBotOrPreview()` skips `POST /api/stats/ping` for `navigator.webdriver`, bot User-Agents, and `*.vercel.app` preview URLs (calls read-only `GET /api/stats` instead).

### 5. SEO & AI Search Optimization (GEO)
- Dynamic `app/sitemap.ts` (`/sitemap.xml`) and `app/robots.ts` (`/robots.txt`).
- Explicit AI search bot allow rules in `robots.ts` (`OAI-SearchBot`, `GPTBot`, `PerplexityBot`, `Google-Extended`).
- `public/llms.txt` (`/llms.txt`) for AI search engines (ChatGPT, Perplexity, Claude).
- JSON-LD Structured Data: `WebApplication` schema in `app/layout.tsx` and `FAQPage` schema in `app/page.tsx`.
- Google Analytics 4 `<script>` injected directly in `<head>` in `app/layout.tsx` so both GA4 tracking and Google Search Console ownership verification work cleanly.

### 6. Production Reliability & Cloud Deployment Fixes
- **Large File Streaming (`frontend-next/lib/api.ts`):** `getFileUrl(id)` routes directly to `https://mozahid343-ilovedownload-api.hf.space/api/download/file/${id}` in production to bypass Vercel proxy payload/timeout limits (keeps `/api/download/file/${id}` on `localhost`).
- **Hugging Face Free Gradio Hosting (`backend/space_app.py`, `packages.txt`, `README.md`):**
  - `packages.txt` installs `ffmpeg`.
  - `space_app.py` disables Gradio 5 Node SSR (`GRADIO_SSR_MODE="false"`), initializes `spaces` ZeroGPU hook, mounts Gradio at `/` on FastAPI, and binds port `7860` explicitly.
  - `requirements.txt` relaxed `aiofiles` pin for Gradio 5.12.0 compatibility and added `psycopg2-binary`.
- **PostgreSQL Readiness (`backend/app/core/database.py`):** Auto-normalizes `postgres://` → `postgresql://`, passes `check_same_thread=False` only for SQLite, and enables `pool_pre_ping=True`.
- **Clean Error Handling (`ytdlp_service.py`, `download.py`, `Downloader.tsx`):**
  - `friendly_error_message()` converts raw `yt-dlp` CLI/wiki errors into clean user-friendly messages.
  - Optional `YOUTUBE_COOKIES` env var support (`_get_cookiefile()`) for authenticating YouTube downloads from cloud datacenter IPs.

---

## 🔐 Environment Variables Reference

### Vercel (`frontend-next` Project Settings)
| Key | Type | Example / Value |
|---|---|---|
| `BACKEND_URL` | Config / Secret | `https://mozahid343-ilovedownload-api.hf.space` |
| `NEXT_PUBLIC_SITE_URL` | **Config** (Production) | `https://ilovedownload.asf.run` |
| `NEXT_PUBLIC_GA_ID` | **Config** (Production) | `G-3JCEF4DVTE` |
| `NEXT_PUBLIC_BACKEND_URL` | **Config** *(optional)* | `https://mozahid343-ilovedownload-api.hf.space` |

### Hugging Face Space (`Mozahid343/ilovedownload-api` → Settings → Variables & Secrets)
| Key | Purpose |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string (`postgresql://...`) for permanent stats & history |
| `RAPIDAPI_KEY` | RapidAPI key for automatic YouTube fallback when `yt-dlp` hits cloud IP limits |
| `RAPIDAPI_HOST` | *(Optional)* `youtube-media-downloader.p.rapidapi.com` (default) or `ytstream-download-youtube-videos.p.rapidapi.com` |
| `RAPIDAPI_URL_ACCESS` | *(Optional)* `normal` (default) or `blocked` — the `urlAccess` param of `youtube-media-downloader`. `proxied` is **not** accepted by that API and falls back to `normal`. |
| `YOUTUBE_COOKIES` | *(Optional)* Netscape-format `cookies.txt` content if using cookies instead of RapidAPI |

### DNS Configuration (`ilovedownload.asf.run`)
| Type | Name | Content | TTL |
|---|---|---|---|
| `A` | `ilovedownload.asf.run` | `76.76.21.21` | `3600` |

---

## 🛠️ Developer Cheat Sheet (Future Updates)

### Run Locally
```powershell
# Terminal 1 — Backend (http://localhost:8000)
cd d:\Way_To_Job\iLoveDownload\backend
.\venv\Scripts\uvicorn.exe app.main:app --reload --port 8000

# Terminal 2 — Frontend (http://localhost:3000)
cd d:\Way_To_Job\iLoveDownload\frontend-next
npm run dev -- --port 3000
```

### Deploy Updates to GitHub + Vercel + Hugging Face
```bash
cd /d/Way_To_Job/iLoveDownload

# 1. Push full repo to GitHub (auto-deploys Vercel frontend)
git add -A
git commit -m "your update message"
git push origin main

# 2. Whenever backend/ changes, push subtree to Hugging Face Space
git branch -D hf-backend 2>/dev/null
git subtree split --prefix backend -b hf-backend
git push -f https://huggingface.co/spaces/Mozahid343/ilovedownload-api hf-backend:main
```

---

## 📌 Optional Future Improvements
- [ ] Add `YOUTUBE_COOKIES` secret on Hugging Face Space (or move backend to a residential/VPS IP) if YouTube bot-check triggers on cloud IP.
- [ ] Keep UptimeRobot HTTP monitor active on `https://mozahid343-ilovedownload-api.hf.space/api/stats` (every 5–15 min) so HF Space stays awake 24/7.
- [ ] Import Google Search Console property into Bing Webmaster Tools for faster ChatGPT Search / Copilot indexing.
- [ ] Add batch URL downloads, format size estimation, and unit/API tests (`backend/tests/`).

---

*Last Updated: 2026-11-29*
*Maintainer: Mozahid Software (https://mozahidulislam.pro.bd/)*

