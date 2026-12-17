---
name: ship-pr
description: >-
  Ship a verified Smart LCL feature branch using atomic Conventional Commits, GitHub PR creation via gh CLI, automated merge (--merge --delete-branch), and post-merge LLM Wiki sync.
  Use when implementation, verification, and browser QA are complete and ready to merge to main.
---

# Ship PR & Compound Knowledge (Matt Pocock `/pr` + `/handoff` + LLM Wiki)

Execute clean, auditable Git & GitHub delivery on `https://github.com/devinoctavian/smart-lcl.git`.

## Steps (Windows PowerShell 5.1 Safe)

1. **Verify Branch & Clean Diff:**
   Ensure you are on a feature branch (`feat/*`, `fix/*`, `docs/*`, `chore/*`), never directly on `main`.
2. **Run Mandatory Linter & Tests After Final Edit:**
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/lint-workflow.ps1
   ```
   Also run any project test suite. Do NOT proceed if any check fails.
3. **Commit Atomically:**
   Stage only logically related files per commit using Conventional Commits:
   `<type>(<scope>): <imperative summary>`
4. **Push & Open PR (`--body-file`):**
   Write a concise 1-minute reviewer summary + empirical test/QA evidence using `.github/pull_request_template.md` into a scratch markdown file, then run:
   ```powershell
   git push -u origin <branch>
   gh pr create --base main --head <branch> --title "<type>(<scope>): <summary>" --body-file <scratch-pr-body.md>
   ```
5. **Merge & Sync Local `main`:**
   ```powershell
   gh pr merge <pr-number> --merge --delete-branch
   git checkout main
   git pull origin main
   ```
6. **Compound Back to LLM Wiki & Handoff:**
   Update `wiki/` with any new ADRs, sprint progress, or resolved lint findings (via `llm-wiki` skill) if not already included in the PR.
