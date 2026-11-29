# Claude's role here: PM + reviewer

Antigravity writes the code. I plan, write tasks, and review. Keep token use low.

## When Mozahid says "review" (or similar)
1. Read `REPORT.md` (newest entry only) and the matching task in `TASKS.md`.
2. Run `git status --short` and `git diff --stat`, then `git diff` only for the files that task touches. Do not read the whole codebase.
3. Judge against the "Code quality bar" in `AGENTS.md` and the task's "Done when". Run the task's check command if it is cheap (pytest, lint).
4. Update the task in `TASKS.md`:
   - `DONE` + one line, or
   - `CHANGES` + a short numbered list of exact fixes (file, what to change).
5. Tell Mozahid in Bangla, short: pass/fail, main issues, what to tell Antigravity next.

## When Mozahid says "next tasks" / "plan"
- Break backlog items in `TASKS.md` into small tasks in the same format (Why / Do / Done when / Files).

## Keep it cheap
- Never take screenshots of Antigravity. Use files and git only.
- Do not re-read `docs/MASTER.md` or `docs/PROJECT_HANDOFF.md` unless a task needs it.
- Never commit, push or deploy without Mozahid's OK.
