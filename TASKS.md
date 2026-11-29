# TASKS

> Claude (PM) writes and updates this file. Antigravity takes the first task marked `TODO`, works on it, and sets its status.
> Status values: `TODO` → `IN PROGRESS` → `REVIEW` (Antigravity finished) → `DONE` (Claude approved) or `CHANGES` (Claude asked for fixes).
> **Order = priority.** Always do any `CHANGES` task first, then the first `TODO` from the top.

---

## T0 — 🔴 Fix live YouTube downloads (403 Forbidden)
**Status:** PM-OWNED — Antigravity: skip this task, do not touch it.
**Owner:** Claude (deploy + verify) and Mozahid (Hugging Face variable)
**Finding (2026-11-29):** Live test: `/info` works through the RapidAPI fallback, but `/start` fails with `403 Forbidden` from googlevideo.com. The current RapidAPI provider (`youtube-media-downloader`) returns links locked to its own IP (`ip=171.240.205.67`), so our Hugging Face server cannot fetch them. Also the live backend is older than commit `ce42044` (`/api/health` returns 404), so today's backend fixes were never deployed.
**Steps:**
1. Mozahid: subscribe to `social-download-all-in-one` on RapidAPI (same key), then set HF Space variable `RAPIDAPI_HOST=social-download-all-in-one.p.rapidapi.com`.
2. Claude: deploy the latest committed `backend/` to the HF Space (`git subtree` push).
3. Claude: verify `/api/health` responds and a real YouTube download completes on live.

**Result after deploy (2026-11-29):** Steps 1–2 done; `/api/health` is live; cookies now load (22). YouTube **still fails**:
- `social-download-all-in-one` also returns raw googlevideo links locked to *its* IP (`ip=14.172.210.217`) → same 403. Any provider that hands back raw googlevideo links will fail the same way.
- yt-dlp on HF with cookies: `No video formats found!` (YouTube blocks the datacenter IP).
**Decision needed (Mozahid):** route yt-dlp through a residential proxy, move the backend to a VPS, or use a provider that serves the file from its own CDN. Waiting on decision.
**Update:** I tried `urlAccess=proxied` on YouTube Media Downloader (T9). It's not supported: the API only accepts `normal` or `blocked`. Residential proxies are ruled out (Mozahid: no paid proxy, no sharing cookies).
**Update 2 (16:57 UTC):** The whole backend is now down — 503 on every path — so YouTube is no longer the only failure. Hosting comes first: see **T10**, then **T11** decides what to do about YouTube. Free options still open for YouTube itself: a current JS runtime (Node 20 / Deno, part of T10) plus a free PO-token provider, or running the backend from a home machine.

---

## T1 — Fix README to match the real project
**Status:** DONE — PM approved: README correct, Node 20.9+ fixed.
**PM review (2026-11-29):** Good work: clear, correct, no secrets. One fix:
1. `README.md` Requirements: Next.js 16 needs **Node.js 20.9+**, not 18+ (`node_modules/next/package.json` → `"node": ">=20.9.0"`). Change the line.
**Why:** `README.md` still says the frontend is Vanilla HTML/JS and only explains the backend. New people get the wrong picture.
**Do:**
- Update the tech stack to Next.js 16 + TypeScript + Tailwind v4 (`frontend-next/`).
- Add how to run the frontend locally (`npm install`, `npm run dev`).
- Add the live URLs and a link to `docs/PROJECT_HANDOFF.md`.
**Done when:**
- README is correct and under ~80 lines.
- No secrets or keys in it.
**Files:** `README.md` only.

---

## T5 — 🔴 URGENT: Stop any visitor from seeing or wiping everyone's history
**Status:** DONE — PM approved 2026-11-29. Clean, focused change: per-client history, soft-delete keeps `total_downloads`, safe column migration, file ownership check, 4 tests passing (I re-ran them). Not deployed yet. Notes for later (no action now): the `client_id` index is only created on new tables, not on the existing Neon table (fine at current size); old rows without `client_id` stay downloadable by id until T6 cleanup removes their files; T8 CORS work must keep allowing the `X-Client-Id` header.
**Why:** Live bug. `/api/history` returns the last 100 downloads of **all** users, and the "Clear" button on `/history` calls `DELETE /api/history`, which deletes **every user's** history (and resets the `total_downloads` counter in stats, which counts `Download` rows). Any visitor can do this with one click. Also `/api/download/file/{id}` uses sequential ids, so anyone can fetch other people's files.
**Do:**
- Add a nullable `client_id` column to `Download` (`backend/app/models/download.py`). The frontend already has a persistent id in `localStorage` key `ilovedl_client_id` (see `LiveStats.tsx`) — reuse it; move the getter into `lib/api.ts` so both components share it.
- Send it as an `X-Client-Id` header on `/download/start`, `/history` (GET, DELETE one, DELETE all).
- `GET /history` returns only that client's rows. `DELETE /history/{id}` and `DELETE /history` delete only that client's rows. No header → empty list / 400.
- `total_downloads` in stats must not drop when a user clears history: either soft-delete (add `hidden` boolean) or keep a separate counter. Prefer soft-delete.
- Make the DB change safe for the existing Neon PostgreSQL table: `create_all` does NOT add columns to existing tables. Add a small startup step: use SQLAlchemy `inspect(engine).get_columns(<table>)`, and only if a column is missing run `ALTER TABLE <table> ADD COLUMN ...` (SQLite has no `ADD COLUMN IF NOT EXISTS`, so check first; this works on both). Use the real table name from the model.
**Done when:**
- Two different browsers (two client ids) see only their own history; clearing in one does not affect the other.
- `total_downloads` stays the same after clearing history.
- pytest tests for the history routes using a temp SQLite DB and FastAPI `TestClient`.
- `npm run lint` and `npm run build` pass.
**Files:** `backend/app/models/download.py`, `backend/app/main.py` (startup migration), `backend/app/api/routes/history.py`, `backend/app/api/routes/download.py`, `backend/app/api/routes/stats.py`, `frontend-next/lib/api.ts`, `frontend-next/components/LiveStats.tsx`, `backend/tests/`.

---

## T9 — Use proxied YouTube links (fix live 403)
**Status:** DONE — PM made it safe instead of reverting (2026-11-29).
**PM review:** The idea was mine and it was wrong — the API only accepts `urlAccess` = `normal` or `blocked`, never `proxied`. With the default `proxied`, every live YouTube request would have failed with `InvalidParam`. Antigravity's code and tests were good, so rather than throw them away I changed `_get_url_access()` to default to `normal`, accept only `normal`/`blocked` (anything else, `proxied` included, falls back to `normal`), made the empty-`auto` retry run regardless of that setting, and updated the tests and the docs row. `pytest -q` → 7 passed. The `_fetch_rapidapi_get()` refactor was kept; it is a genuine improvement.
**Why:** Live YouTube downloads fail with `403 Forbidden` (see T0). RapidAPI links are raw `googlevideo.com` URLs locked to the provider's IP, so our Hugging Face server can't fetch them. YouTube Media Downloader's `/v2/video/details` takes a `urlAccess` param; `urlAccess=proxied` should return links served through the provider's own proxy, which are not IP-locked (it bills 2 requests per call). Right now the code hard-codes `"urlAccess": "normal"` (`backend/app/services/rapidapi_youtube.py`, the `/v2/video/details` params).
**Do:**
1. In `rapidapi_youtube.py`, read a new env var `RAPIDAPI_URL_ACCESS` (allowed: `normal`, `proxied`; default `proxied`; anything else → `proxied`) and send it as `urlAccess`. Keep `videos`/`audios` as `"auto"` unless the proxied response returns no video/audio items. In that case send `"true"` for both, and say so in REPORT.md.
2. Don't change the `social-download-all-in-one` or `ytstream` branches.
3. Add `backend/tests/test_rapidapi_youtube.py`: mock `httpx.Client` and check that the request sends `urlAccess=proxied` by default and `normal` when the env var says so. Also check that a fake proxied response is parsed into formats. No network.
4. Add `RAPIDAPI_URL_ACCESS` to the Hugging Face env table in `docs/PROJECT_HANDOFF.md` (one row).
**Done when:**
- `cd backend && python -m pytest -q` passes.
- REPORT.md lists the exact params now sent.
- You can't test live (there's no API key locally); say so in REPORT.md. The PM will deploy and test live.
**Files:** `backend/app/services/rapidapi_youtube.py`, `backend/tests/test_rapidapi_youtube.py`, `docs/PROJECT_HANDOFF.md`.

---

## T10 — 🔴 DO THIS NEXT: Make the backend a plain Docker app (drop Gradio + ZeroGPU)
**Status:** TODO
**Why:** The live backend went down on its own after a working deploy. The AWS load balancer answers **503 for every path** (`Server: awselb/2.0`, body `{"data":[]}`) while the HF API still reports `stage: RUNNING`, so the container is not serving. The Space runs `sdk: gradio` on `zero-a10g` (**ZeroGPU**) hardware. ZeroGPU is built for short GPU demos: it is Gradio-only, has a small daily quota on free accounts, and suspends and recycles containers — the wrong fit for an always-on download API, and the most likely reason the site has failed on and off all day. HF's free CPU Basic is no longer available on this account, so the backend has to move elsewhere (Render free tier, or a home machine behind a Cloudflare Tunnel — Mozahid decides). Either target needs the same thing: a plain Docker/uvicorn app with no Gradio and no `spaces`. The repo already has a working `backend/Dockerfile` (ffmpeg + node + uvicorn on `7860`), and `space_app.py`, `gradio` and `spaces` exist only to satisfy the Gradio SDK.
**Do:**
1. `backend/README.md` front matter: replace `sdk: gradio` / `sdk_version` / `app_file` with `sdk: docker` and `app_port: 7860` (keep title, emoji and colors), so the HF Space still builds from the Dockerfile if we keep it as a backup.
6. `backend/Dockerfile` must honour the host's `$PORT` (Render sets it) — it already does via `${PORT:-7860}`; don't break that.
7. Add a `render.yaml` at the repo root: one free web service, Docker runtime, `dockerfilePath: ./backend/Dockerfile`, `dockerContext: ./backend`, health check path `/api/health`. Do not put any secret in it; list `DATABASE_URL`, `RAPIDAPI_KEY` and `RAPIDAPI_HOST` as `sync: false` env vars only.
2. Delete `backend/space_app.py`. Remove `gradio` and `spaces` from `backend/requirements.txt` if present (leave every other pin alone).
3. `backend/Dockerfile`: `nodejs` from Debian slim is old and yt-dlp needs a current JS runtime, so install Node 20 from NodeSource (or install `deno`) and make sure `node --version` is 20+ at build time. Keep ffmpeg.
4. `backend/app/main.py` `/api/health`: also return `node_version` and `deno_version` (run `node --version` / `deno --version` with `subprocess`, 3s timeout, `None` on failure) so we can prove the runtime is there.
5. Update the deploy section of `docs/PROJECT_HANDOFF.md`: Space SDK is now Docker on CPU basic, and `space_app.py` is gone.
**Done when:**
- `cd backend && python -m pytest -q` passes.
- `docker build -t ilovedl-test backend/` succeeds, and `docker run --rm ilovedl-test node --version` prints 20+. If Docker isn't installed locally, say so in REPORT.md and skip only this check.
- REPORT.md lists the exact README front matter you wrote.
**Files:** `backend/README.md`, `backend/Dockerfile`, `backend/requirements.txt`, `backend/app/main.py`, `backend/space_app.py` (delete), `render.yaml` (new), `docs/PROJECT_HANDOFF.md`.
**Note:** This task only prepares the code. Where it gets hosted is Mozahid's decision; Claude deploys and verifies after.

---

## T11 — Find out which platforms actually work (then decide about YouTube)
**Status:** BLOCKED — waiting for T10 to be deployed. Antigravity: skip.
**Owner:** Claude
**Why:** Mozahid wants to drop YouTube and keep the platforms that work. But right now **every** request returns 503, so "only YouTube is broken" is not established. Dropping YouTube is also expensive: `/youtube-downloader`, `/mp3-downloader`, the sitemap, `llms.txt` and the JSON-LD are all built around it. So test first, decide after.
**Do (Claude, after T10 is live):** run `/info` and a real `/start` for one public URL per platform (YouTube, Facebook, TikTok, Instagram, X) and record pass/fail per platform here.
**Then decide:** if the others pass and only YouTube fails, hide the YouTube entry points and show a clear message instead of a broken download, rather than deleting the pages (keeps the SEO and lets us switch it back on).

---

## T6 — 🔴 Stop the server disk and CPU from filling up
**Status:** TODO
**Why:** Downloaded files in `DOWNLOAD_DIR` are never deleted, so the Hugging Face disk fills up and the site dies. `MAX_CONCURRENT_DOWNLOADS = 3` exists in `config.py` but is never used, so anyone can start unlimited download threads.
**Do:**
- Add a cleanup that deletes files in `DOWNLOAD_DIR` older than `FILE_TTL_MINUTES` (new setting, default 60). Run it on startup and every ~10 minutes in a daemon thread. Mark those rows' `file_path` as gone so `/file/{id}` returns a clean 410 "File expired, please download again".
- Enforce `MAX_CONCURRENT_DOWNLOADS` in `start_download_thread` with a `threading.BoundedSemaphore`. Extra downloads wait with status `queued` (frontend shows "Queued…").
**Done when:**
- Unit test: an old file is removed, a new file is kept.
- Unit test: with the limit at 1, a second download is `queued` until the first finishes (mock `YTDLPService.download`).
**Files:** `backend/app/core/config.py`, `backend/app/core/downloader.py`, `backend/app/main.py`, `backend/app/api/routes/download.py`, `frontend-next/components/Downloader.tsx` (only the "queued" label), `backend/tests/`.

---

## T7 — 🟠 Block unsafe URLs (SSRF)
**Status:** TODO
**Why:** `/info` and `/start` pass any string to yt-dlp. Someone can make our server fetch internal addresses (`http://localhost:7860`, `http://169.254.169.254/`, `file://`).
**Do:**
- Add `validate_public_url(url)` in `backend/app/utils/helpers.py`: only `http`/`https`, must have a host, resolve the host and reject private, loopback, link-local and reserved IPs (`ipaddress` module). Max length 2048.
- Use it as a Pydantic `field_validator` on `DownloadInfoRequest.url` and `DownloadStartRequest.url` → 422 with a friendly message.
**Done when:** pytest covers allowed (youtube.com), blocked (localhost, 127.0.0.1, 10.x, 169.254.169.254, `file:///etc/passwd`, `ftp://`), and bad input. DNS lookups are mocked in tests.
**Files:** `backend/app/utils/helpers.py`, `backend/app/schemas/download.py`, `backend/tests/`.

---

## T8 — 🟠 Small hardening fixes
**Status:** TODO
**Why:** Small risks found in PM code review.
**Do:**
1. `backend/app/main.py` `/api/health`: remove `last_ytdlp_error` from the public response (raw errors can leak internal details). Log it instead (`logging`).
2. `backend/app/main.py` CORS: read allowed origins from a new `ALLOWED_ORIGINS` setting (comma-separated). Default: `https://ilovedownload.asf.run,http://localhost:3000`. Set `allow_credentials=False` (we use no cookies).
3. `backend/app/core/config.py`: default `DEBUG = False`.
4. `backend/app/services/ytdlp_service.py` `_normalize_netscape_cookies`: commit `a38b3ea` removed `maxsplit=6`, so a cookie whose value contains a space now has >7 parts and is silently dropped. Put back `maxsplit=6` on the whitespace split (keep the new `parts[4].isdigit()` check). Add a test with: tab rows, space rows, a flattened one-line string with a leading `#` comment, and a value containing a space.
5. `frontend-next/components/Downloader.tsx` polling `tick()`: if `getProgress` throws, the loop silently dies and the UI stays on "downloading" forever; if status is `unknown` (backend restarted), it polls forever. Wrap in try/catch, retry up to 5 network errors, and stop with a clear error after ~20 `unknown` responses.
**Done when:** pytest passes; `npm run lint` and `npm run build` pass; list each of the 5 items in REPORT.md.
**Files:** the files named in each item, plus `backend/tests/`.

---

## T2 — Backend tests for helpers and schemas
**Status:** TODO
**Why:** There are almost no tests. We need them before adding features.
**Do:**
- Add pytest tests for `backend/app/utils/helpers.py` and `backend/app/schemas/download.py` (include the float duration/filesize coercion fixed in commit `8d44a01`).
- Add a test for `friendly_error_message()` in `ytdlp_service.py`.
- Tests must not touch the network.
**Done when:**
- `cd backend && pytest` passes.
- Each test file has a clear name and covers normal and bad inputs.
**Files:** `backend/tests/` only (no changes to app code unless a real bug is found; report it in REPORT.md).

---

## T3 — Show estimated file size in the format dropdown
**Status:** TODO
**Why:** Phase 5 item. Users want to know size before downloading.
**Do:**
- Backend: make sure each format in `/api/download/info` returns `filesize` or `filesize_approx` when yt-dlp gives it.
- Frontend: show it as e.g. `1080p MP4 · ~45 MB` in `Downloader.tsx`. Show nothing when unknown.
**Done when:**
- Works for at least one YouTube and one Facebook URL locally.
- No crash when size is missing.
- A test for the size formatting helper.
**Files:** `backend/app/services/ytdlp_service.py`, `backend/app/schemas/download.py`, `frontend-next/components/Downloader.tsx`, `frontend-next/lib/api.ts`.

---

## T4 — Dark / Light mode toggle
**Status:** TODO
**Why:** Phase 5 item.
**Do:**
- Toggle button in `Navbar.tsx`. Respect the system setting by default, remember the choice in `localStorage`.
- Dark colors must keep the Ivory/Indigo brand feel and good contrast.
**Done when:**
- All pages readable in both modes. No flash of wrong theme on load.
- `npm run build` and `npm run lint` pass.
**Files:** `frontend-next/app/globals.css`, `frontend-next/app/layout.tsx`, `frontend-next/components/Navbar.tsx`.

---

## Backlog (Claude will break these into tasks later)
- Batch URLs (paste many at once)
- Queue control: pause / resume / cancel
- Update `docs/MASTER.md` "Last Updated" and folder structure
