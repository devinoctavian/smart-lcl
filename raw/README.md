# Raw Sources Archive (`raw/`)

> **STRICT IMMUTABILITY POLICY (Karpathy LLM Wiki Layer 1):**
> Files inside `raw/` are **read-only primary sources**. AI agents MUST NEVER edit, reformat, or delete existing files in `raw/`.
> All synthesis, normalization, contradiction detection, and updates belong in `wiki/` and `specs/`.

## Catalog of Archived Sources

| Filename | Original Source | Captured Date | Purpose |
| :--- | :--- | :--- | :--- |
| `sprint-2-users-storyboards-interfaces.pdf` | `Sprint2_SmartLCL_Users_Storyboards_Interfaces (1).pdf` | 2026-12-18 | Sprint 2 user definitions (5 roles), big-picture & close-up storyboards, interface proposals, lo-fi wireframes, and role-access boundaries |
| `prototype-bright-ayu-v1.html` | `smart_lcl_bright_ayu_app.html` | 2026-12-18 | Baseline 15-screen interactive HTML prototype for the Primary User (SME Exporter) with Bright AYU theme |

## How to Add a New Source
1. Place the original unaltered file in `raw/` using kebab-case naming (e.g., `sprint-3-customs-ceisa-spec.pdf`).
2. Add a row to the catalog table above.
3. Run the `llm-wiki` skill **Ingest** and **Lint** steps to compile the source into `wiki/`.
