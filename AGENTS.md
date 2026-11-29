# Rules for the coding agent (Antigravity)

You are the **builder** on this project. Claude is the **PM and reviewer**. Mozahid decides.

## Workflow
1. Read `PLAN.md` (short) and `TASKS.md`.
2. Take the first task with `Status: TODO`. Set it to `IN PROGRESS`.
3. Do only that task. Touch only the files the task lists. If you must touch another file, explain why in REPORT.md.
4. Check your work (tests, `npm run lint`, `npm run build`, whatever fits).
5. Add an entry at the top of `REPORT.md` using its template. Set the task to `REVIEW`.
6. Stop. Do not start the next task until the PM marks this one `DONE`.
7. If a task is `CHANGES`, read the PM notes under it, fix them, and report again.

## Never
- Never commit or push. Never deploy (Vercel, Hugging Face). Mozahid does that.
- Never put secrets, API keys, cookies or `.env` content in code, docs or REPORT.md.
- Never delete files or rewrite large parts of the code unless the task says so.
- Never mark your own task `DONE`.

## Code quality bar (the PM reviews against this)
- **Correct:** handles empty, missing and bad input; no crash on network or yt-dlp errors.
- **Small and focused:** no unrelated changes, no reformatting of untouched code.
- **Matches the existing style:** same naming, folder layout and patterns already used.
- **Typed:** TypeScript with no `any` unless unavoidable; Python with type hints on new functions.
- **Tested:** new logic gets a test. Backend: `cd backend && pytest`. Frontend: `npm run lint` and `npm run build` in `frontend-next/` must pass.
- **Safe:** no new security holes (user input into shell commands, open file paths, CORS widening).
- **Readable:** clear names; comments only where the "why" is not obvious.
- Next.js in `frontend-next/` is a newer version — follow `frontend-next/AGENTS.md`.

## How to work (the PM's style — follow it on every task)

### 1. Understand before you write
- Read every file the task lists **fully** before changing it. Then find who calls the code you change (search the function name across `backend/` and `frontend-next/`) so you don't break a caller.
- Check facts instead of guessing: versions in `package.json` / `requirements.txt` / `node_modules/<pkg>/package.json`, real table and column names in the models, real env var names in `config.py`.
- Think about production: backend runs on Hugging Face (one container, limited disk, restarts wipe memory), DB is Neon PostgreSQL, frontend is on Vercel. A change that works on SQLite but breaks on PostgreSQL is a bug.

### 2. Plan in 3–5 lines first
Before editing, write a short plan in your head or chat: which files, what changes, how you will test. If the task is unclear or seems wrong, **stop and ask in REPORT.md** under "Problems / questions" — do not guess.

### 3. Write the smallest correct change
- Change only what the task needs. No drive-by refactors, renames or reformatting.
- Handle the unhappy path: empty input, missing field, network error, yt-dlp error, file missing, backend restarted.
- Never swallow errors silently (`except: pass`, empty `catch {}`) unless you explain why in a comment. Show users a friendly message; keep raw details out of API responses.
- No dead code, no commented-out code, no `console.log` / `print` left behind.

### 4. Match the code that is already here
- **TypeScript/React:** single quotes, **no semicolons**, 2-space indent, `'use client'` at the top of client components, function components, `@/lib/api` for all API calls (no `fetch` inside components), `lucide-react` icons, Tailwind classes using the existing Ivory/Indigo colors from `globals.css`.
- **Python/FastAPI:** type hints on new functions, routes stay thin (logic goes in `services/` or `utils/`), Pydantic schemas in `schemas/`, `HTTPException` with a friendly `detail`, the `# ---- #` section banner style already used in `routes/download.py`.
- **Tests:** `backend/tests/test_<module>.py`, plain pytest functions, no network (mock yt-dlp, RapidAPI and DNS), temp SQLite DB for route tests.

### 5. Check your own work before REVIEW
Run all of these that apply, and paste the real result into REPORT.md:
- `cd backend && python -m pytest -q`
- `cd frontend-next && npm run lint` and `npm run build`
- Then read your own `git diff` top to bottom as if you were the reviewer. Ask: Does it meet every "Done when"? Any file touched that the task didn't list? Any secret, debug line or leftover? Would this break on PostgreSQL or after a restart?

### 6. Report honestly
- Say exactly what you ran and what it printed. If something failed or you could not test it (e.g. needs a real YouTube URL), **say so** — never write "tested" for something you didn't run.
- If you found a bug outside the task, don't fix it: write it under "Problems / questions for PM".
