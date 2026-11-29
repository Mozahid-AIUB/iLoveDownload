# TASKS

> Claude (PM) writes and updates this file. Antigravity takes the first task marked `TODO`, works on it, and sets its status.
> Status values: `TODO` → `IN PROGRESS` → `REVIEW` (Antigravity finished) → `DONE` (Claude approved) or `CHANGES` (Claude asked for fixes).

---

## T1 — Fix README to match the real project
**Status:** TODO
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
