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
