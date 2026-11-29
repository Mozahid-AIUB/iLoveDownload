# REPORT

> Antigravity adds one entry at the TOP after finishing each task. Keep it short. Claude (PM) reads only this file and `git diff` to review.

## Template (copy this for each task)

```
## T? — <task title>
**Date:** YYYY-MM-DD
**Status:** REVIEW
**What I changed:**
- <file>: <one line on what and why>
**How I checked it:**
- <command you ran> → <result, e.g. "pytest: 12 passed">
**Problems / questions for PM:**
- <anything unclear, any bug found, or "none">
```

---

<!-- New entries go below this line, newest first -->

## T9 — Use proxied YouTube links (fix live 403)
**Date:** 2026-11-29
**Status:** REVIEW
**What I changed:**
- `backend/app/services/rapidapi_youtube.py`: Added `_get_url_access()` reading `RAPIDAPI_URL_ACCESS` (`normal` or `proxied`, default `"proxied"`, any invalid value falls back to `"proxied"`) and `_fetch_rapidapi_get()` helper for `/v2/video/details`. Exact params sent on `youtube-media-downloader`: `{"videoId": video_id, "urlAccess": url_access, "videos": "auto", "audios": "auto"}`, and if `url_access == "proxied"` returns empty `audios.items` and `videos.items`, it retries once with `{"videoId": video_id, "urlAccess": url_access, "videos": "true", "audios": "true"}`. Untouched: `social-download-all-in-one` and `ytstream` branches.
- `backend/tests/test_rapidapi_youtube.py`: Added 3 offline pytest tests mocking `httpx.Client` to verify default `urlAccess="proxied"`, `RAPIDAPI_URL_ACCESS=normal`, invalid-value fallback to `"proxied"`, proxied format parsing, and `videos="true"` / `audios="true"` retry when `"auto"` returns no streams.
- `docs/PROJECT_HANDOFF.md`: Added `RAPIDAPI_URL_ACCESS` row to the Hugging Face environment variables table.
**How I checked it:**
- `cd backend && .\venv\Scripts\python.exe -m pytest -q` → `7 passed, 2 warnings in 8.12s` (all mocked, no network).
- Could not test live against RapidAPI here (no local API key configured / offline test only); PM will deploy and test live.
**Problems / questions for PM:**
- Earlier in this conversation when testing `youtube-media-downloader.p.rapidapi.com` with `urlAccess=proxied`, the API returned `{"errorId":"InvalidParam","reason":"Parameter 'urlAccess' is not in [normal, blocked]."}`. With this change, if `urlAccess=proxied` is rejected on live deploy, `RAPIDAPI_URL_ACCESS=normal` can revert to `"normal"` via env var without a code change.

## T5 — Stop any visitor from seeing or wiping everyone's history
**Date:** 2026-11-29
**Status:** REVIEW
**What I changed:**
- `backend/app/models/download.py`: Added nullable indexed `client_id` (`String(64)`) and `hidden` (`Boolean`, default `False`) columns to `Download` (`downloads` table).
- `backend/app/main.py`: Added `ensure_download_columns(engine)` startup helper using `inspect(engine).get_columns("downloads")` to safely run `ALTER TABLE downloads ADD COLUMN ...` on existing SQLite/PostgreSQL tables when missing.
- `backend/app/api/routes/history.py`: Scoped `GET /api/history` (returns `[]` without `X-Client-Id`), `DELETE /api/history/{id}`, and `DELETE /api/history` (`400` without `X-Client-Id`) to the caller's `client_id` using soft-delete (`hidden = True`).
- `backend/app/api/routes/download.py`: Saved `X-Client-Id` on `POST /api/download/start` and enforced matching `client_id` (query param or header, `403` on mismatch) on `GET /api/download/file/{id}` when `dl.client_id` is set.
- `backend/app/api/routes/stats.py`: Added comment confirming `total_downloads` includes soft-deleted (`hidden`) completed rows so clearing history preserves the counter.
- `frontend-next/lib/api.ts` & `frontend-next/components/LiveStats.tsx`: Moved `getOrCreateClientId()` (`localStorage` key `ilovedl_client_id`) into `lib/api.ts`, shared it with `LiveStats.tsx`, sent `X-Client-Id` on `startDownload`, `getHistory`, `deleteHistory`, and `clearHistory`, and appended `?client_id=` in `getFileUrl`.
- `backend/tests/test_history.py`: Added 4 pytest tests with a temp SQLite DB and mocked `start_download_thread` covering client isolation, `400`/`404` checks, preserved `total_downloads`, `/file/{id}` ownership guard, and legacy table migration.
**How I checked it:**
- `cd backend && .\venv\Scripts\python.exe -m pytest -v` → `4 passed in 4.03s`
- `cd frontend-next && npm run lint` → passed (`0` errors)
- `cd frontend-next && npm run build` → Next.js 16.4.6 production build succeeded
**Problems / questions for PM:**
- Installed `pytest` into local `backend/venv/` to run the test suite (`requirements.txt` left untouched per task `Files`).

## T1 — Fix README to match the real project (review fix)
**Date:** 2026-11-29
**Status:** REVIEW
**What I changed:**
- `README.md`: Updated Node.js requirement from `18+` to `20.9+` as required by Next.js 16.
**How I checked it:**
- Verified `README.md` Requirements line (`**Node.js** 20.9+`) and line count (`51` lines).
**Problems / questions for PM:**
- none

## T1 — Fix README to match the real project
**Date:** 2026-11-29
**Status:** REVIEW
**What I changed:**
- `README.md`: Replaced outdated Vanilla HTML/CSS/JS instructions with the Next.js 16 + React 19 + TypeScript + Tailwind v4 (`frontend-next/`) stack, added local run commands for both backend (`uvicorn`) and frontend (`npm install`, `npm run dev`), listed live Vercel/HF URLs, and linked `docs/PROJECT_HANDOFF.md` and `docs/MASTER.md` in 51 lines with zero secrets.
**How I checked it:**
- `(Get-Content README.md).Count` → `51` lines (under ~80 lines).
- Verified `frontend-next/next.config.ts` dev rewrite (`/api/:path*` → `http://localhost:8000/api/:path*`), `frontend-next/package.json`, and `docs/PROJECT_HANDOFF.md` live URLs match verbatim.
**Problems / questions for PM:**
- none
