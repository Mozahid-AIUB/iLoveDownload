# PLAN — iLoveDownload

> Owner: Claude (PM) · Builder: Antigravity · Decider: Mozahid
> Full details: `docs/MASTER.md` and `docs/PROJECT_HANDOFF.md`. Read those only when a task needs them.

## Goal
A fast, safe, simple web app: paste a video URL (YouTube, Facebook, TikTok, Instagram, X and 1000+ sites), pick a format, download it.

## Current state (2026-11-29)
- Live: frontend on Vercel (`https://ilovedownload.asf.run`), backend on Hugging Face Spaces.
- Backend: FastAPI + yt-dlp + RapidAPI fallback, SQLite locally / Neon PostgreSQL in production.
- Frontend: Next.js 16 App Router + TypeScript + Tailwind v4 in `frontend-next/`.
- Done: core download flow, history, live stats, SEO pages, deployment.

## Next goals (in order)
1. Keep production stable. No change may break the live download flow.
2. Add tests so changes can be checked safely.
3. Finish the Phase 5 features: file size estimate, dark mode, batch URLs, queue control.
4. Keep the docs true to the code.

## Rules that never change
- Never commit secrets (`.env`, API keys, cookies).
- Never push to `main` or deploy without Mozahid's OK.
- Small changes. One task = one focused change.
