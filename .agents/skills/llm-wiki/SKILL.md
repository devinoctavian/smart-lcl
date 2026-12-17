---
name: llm-wiki
description: >-
  Maintain the Smart LCL persistent Markdown knowledge base (Karpathy LLM Wiki pattern) across raw/, wiki/, and specs/.
  Use when ingesting new Sprint documents, Figma specs, or regulations, querying domain rules, feeding PR outcomes back into wiki/, or linting for contradictions and broken links.
---

# LLM Wiki Workflow (Andrej Karpathy Pattern)

Maintain `wiki/` as a **compiled, interlinked single source of truth** rather than re-deriving knowledge from scratch on every prompt.

## Three-Layer Architecture

1. **`raw/` (Immutable Sources):** Original PDFs, prototypes, regulation notes, and meeting exports. **NEVER edit or delete files in `raw/`.**
2. **`wiki/` (Compiled Knowledge):** Interlinked Markdown files organized by `domain/`, `design/`, `sprints/`, `lint/`, and `decisions/`, indexed from `wiki/index.md`.
3. **Schema (`AGENTS.md` + this skill):** Governs link conventions, immutability, and lint rules.

## Five Core Operations

### 1. Ingest (Compile a New Source)
1. Confirm the raw file exists in `raw/` and is listed in `raw/README.md`.
2. Read the new source thoroughly.
3. Extract and update affected pages in `wiki/domain/`, `wiki/design/`, and `wiki/sprints/`:
   - Prefer updating existing canonical pages over creating duplicates.
   - Use relative Markdown links (`[RBAC Matrix](../domain/rbac-matrix.md)`) between related pages.
4. Update `wiki/index.md` if any new page was added.
5. Run **Lint** immediately after ingesting.

### 2. Browse & 3. Query
- Start at `wiki/index.md` to locate authoritative pages instead of guessing from memory.
- Follow relative links across `wiki/domain/` and `wiki/decisions/` before answering domain or RBAC questions.

### 4. Output-to-Wiki (Compound Learning)
After completing a spec, ADR, or merged PR:
- Record architectural/data decisions in `wiki/decisions/adr-NNN-<slug>.md`.
- Update `wiki/sprints/` with newly implemented screens/roles or resolved gaps.
- Keep `wiki/index.md` synchronized.

### 5. Lint (Health & Contradiction Check)
1. Run the automated link & structure check:
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/lint-workflow.ps1
   ```
2. Audit `wiki/` vs `raw/` and code for:
   - Contradictory IDs, pricing units, routes, or status names.
   - Orphan pages not linked from `wiki/index.md`.
   - RBAC rule drift against `wiki/domain/rbac-matrix.md`.
3. Log new findings in `wiki/lint/YYYY-MM-DD-<topic>.md` and resolve via an ADR in `wiki/decisions/`.
