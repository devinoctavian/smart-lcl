# CLAUDE.md

This repository uses **`AGENTS.md`** as its single source of truth for agent engineering rules, LLM Wiki knowledge management, Design System tokens (Material 3 + Flexport Latitude), 5-role RBAC invariants, and Git/GitHub PR automation.

Before starting any task:
1. Read `AGENTS.md` in full.
2. Browse `wiki/index.md` to load current domain context, RBAC rules, and ADRs.
3. Follow the modular skills in `.agents/skills/*/SKILL.md` for the stage you are executing (`scope-office-hours`, `grill-and-spec`, `domain-modeling`, `slice-to-tickets`, `design-review`, `tdd-implement`, `verify-and-interrogate`, `multi-viewport-qa`, `ship-pr`, `llm-wiki`).
4. Never modify files inside `raw/`.
