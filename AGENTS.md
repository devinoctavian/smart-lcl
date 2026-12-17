# Smart LCL — Unified Engineering & Agent Rules

> Canonical workspace rules combining **LLM Wiki (Andrej Karpathy)**, **Matt Pocock Skills**, **gstack**, **pstack**, **Material 3 Design Kit (Figma Community)**, and **Flexport Latitude Design System**.

## 1. Project Overview

**Smart LCL** ("Ship Smart. Export Further.") is a cross-border Less-than-Container-Load (LCL) consolidation platform connecting Indonesian SME exporters (UMKM) to Malaysian importers.

### Release 1 Scope: 5 Roles × 4 Form-Factors

| Role | Form-Factor | Core Responsibility |
| :--- | :--- | :--- |
| **Indonesian SME Exporter** *(Primary)* | Mobile App (Android + iOS) | Enter cargo, get matched CBM quote, auto-fill/upload docs, book & pay, track live, ask **AYU** assistant |
| **Warehouse Operator (CFS)** | Tablet (at CFS warehouse) | View incoming cargo queue, scan & measure cartons, flag size mismatch, manage 20GP load plan, seal & mark loaded |
| **Customs Broker (PPJK)** | Desktop Web Dashboard | Review case queue & auto-built document pack, correct HS codes, submit to CEISA 4.0 / uCustoms, keep audit trail |
| **Malaysian Importer (Buyer)** | Mobile Web (link, no install) | Track live position & ETA, view landed cost (freight + duty + SST), pay duties, confirm receipt with photo |
| **Platform Admin** | Desktop Web Dashboard | Monitor KPIs (utilisation, shipments, revenue), approve consolidators, set pricing/commission rules, resolve disputes, export reports |

**Release 1 Boundary:** Drivers and shipping lines are **out of scope** for Release 1. Protect this boundary with `scope-office-hours`.

### Mobile-First App & Tech Stack Mandate (`ADR-002`)
- **Project Type:** Smart LCL is a **mobile-first cross-platform application project**.
- **Stack:** **React Native + Expo (TypeScript, Expo Router, React Native Web)** inside `mobile/`, tested with **Vitest** (`mobile/tests/`, never inside `mobile/app/`).
- **Token Sync:** `mobile/src/theme/tokens.ts` MUST mirror `design-tokens/tokens.json` (Light/Dark M3 + Flexport Latitude) and pass automated token-parity tests.

---

## 2. Layer 0 (Continuous): LLM Wiki Knowledge Backbone

We treat project knowledge as a **compiled, persistent Markdown wiki**, not ad-hoc search over raw files:

1. **`raw/` (Immutable Source Archive):**
   - Contains original Sprint PDFs, regulation notes, and baseline HTML prototypes.
   - **HARD RULE:** Agents MUST NEVER edit, overwrite, or delete files inside `raw/`. Add new sources with descriptive filenames and update `raw/README.md`.
2. **`wiki/` (Compiled Knowledge Base):**
   - Maintained continuously by agents via `.agents/skills/llm-wiki/SKILL.md`.
   - Entry point: `wiki/index.md`. Contains `wiki/domain/`, `wiki/design/`, `wiki/sprints/`, `wiki/lint/`, and `wiki/decisions/`.
3. **Wiki Operations:**
   - **Ingest:** Whenever a new raw source, Figma export, or sprint requirement arrives, synthesize it into `wiki/` with relative Markdown links.
   - **Lint:** Run contradiction & link-integrity checks (`scripts/lint-workflow.ps1`) to catch drift (e.g., ID formats, pricing units, corridor names, role permissions) and record findings in `wiki/lint/` + `wiki/decisions/`.
   - **Output-to-Wiki:** Feed completed architecture decisions, PR summaries, and resolved design gaps back into `wiki/`.

---

## 3. Unified 6-Stage Delivery Pipeline

Every feature, fix, or UI slice follows this end-to-end sequence using workspace skills in `.agents/skills/`:

| Stage | Skill | Origin | Mandatory Deliverable / Gate |
| :--- | :--- | :--- | :--- |
| **1. Scope Guard** | `scope-office-hours` | `gstack` | Confirm Release 1 role fit, wedge value, and prevent scope creep |
| **2. Interrogate & Spec** | `grill-and-spec` + `domain-modeling` | `mattpocock/skills` | Resolve every ambiguity before coding; lock types/invariants in `specs/<feature>.md` |
| **3. Slice & Design Gate** | `slice-to-tickets` + `design-review` | `mattpocock/skills` + `gstack` | Vertical tracer-bullet tickets + M3/Flexport Latitude design review |
| **4. Build** | `tdd-implement` | `mattpocock/skills` + `pstack` | Reproduce bug/test first (Red-Green-Refactor); small, surgical diffs only |
| **5. Verify & QA** | `verify-and-interrogate` + `multi-viewport-qa` | `pstack` + `mattpocock/skills` + `gstack` | Adversarial RBAC/security check + real-browser QA across Mobile, Tablet, Desktop |
| **6. Ship & Compound** | `ship-pr` + `llm-wiki` | `mattpocock/skills` + Karpathy | Atomic commits on feature branch, PR with evidence, `--merge --delete-branch`, update `wiki/` |

### Orchestration Anti-Patterns (Strictly Forbidden)
- Do **NOT** install competing top-level monolithic hooks/wrappers (`gstack` full hooks + `pstack /poteto-mode` simultaneously). Use the modular skills in `.agents/skills/`.
- Do **NOT** skip `grill-and-spec` or `design-review` for multi-role or UI-facing work.

---

## 4. Design System Mandate: Material 3 + Flexport Latitude

All UI work MUST blend two systems via the shared tokens in `design-tokens/tokens.json` and `design-tokens/tokens.css` (documented in `wiki/design/design-system.md`):

1. **Material 3 Design Kit (Figma Community) — Visual & Interaction Foundation:**
   - Use 3-tier tokens (`reference` → `system` → component), semantic color roles (`--md-sys-color-primary`, `on-primary`, `surface-container-*`, `error`, etc.) derived from Smart LCL Bright AYU seed colors (`#0D2B4E` Navy, `#00D4FF` Cyan, `#FF6B6B` Coral), M3 typography scale (`display`, `headline`, `title`, `body`, `label`), M3 shape/elevation/state-layers, and adaptive breakpoints.
   - Touch targets MUST be at least **48dp / 48px** on Mobile and Tablet interfaces.
   - When a Figma file/URL is provided, inspect with Figma MCP (`get_design_context`, `get_variable_defs`) after loading `figma-design-to-code`.
2. **Flexport Latitude Design System — Logistics Domain UX Layer:**
   - **Exception-First Triage:** Surface urgent blockers immediately (size mismatch `+0.2 CBM`, flagged HS code, missing Certificate of Origin / Form D, overdue cut-off, open disputes) before routine status metrics.
   - **Tabular Numerals:** Apply `.tabular-nums` (`font-variant-numeric: tabular-nums`) on all CBM, weight (kg), MYR/IDR currency, HS codes, container fill %, and ETA timestamps.
   - **Role-Based Blend & Density:**
     - SME Exporter Mobile & Malaysian Importer Mobile Web: **70% Material 3 / 30% Latitude** (`spacious` 56px touch rows, conversational AYU cards, single-flow booking).
     - Warehouse Operator Tablet (CFS): **50% Material 3 / 50% Latitude** (`comfortable` 48px rows, camera scan + 20GP fill gauge + mismatch alert).
     - Customs Broker Desktop & Platform Admin Desktop: **35% Material 3 / 65% Latitude** (`compact` 36px dense tables, split-pane document comparison, immutable audit trail).

---

## 5. Non-Negotiable 5-Role RBAC Invariants

Every API, state store, and UI screen MUST enforce strict role isolation (see `wiki/domain/rbac-matrix.md`):

1. **SME Exporter:** Sees **only** her own shipments, quotes, and documents. MUST NEVER see other exporters' cargo, prices, container load plans, or customs filing screens.
2. **Warehouse Operator (CFS):** Sees incoming cargo queue, physical measurements, and 20GP load plans. MUST NEVER see payments, commission, exporter bank details, or edit customs filings.
3. **Customs Broker (PPJK):** Sees **only** shipments assigned to her. MUST NEVER see payments or platform commission.
4. **Malaysian Importer (Buyer):** Accesses via no-install shipment link; sees **only** his own shipment, live ETA, landed cost, and docs. MUST NEVER see exporter pricing/margin, other buyers' shipments, or container load plans.
5. **Platform Admin:** Sees aggregate KPIs, consolidator approvals, pricing/commission rules, and disputes. Customs filings are **strictly read-only** for Admin (audit trail integrity); cargo details remain **masked** unless a dispute is opened.

---

## 6. Verification-First Guardrails (`pstack` Discipline)

- **Reproduce Before Fixing:** Never edit application code to fix a bug until you have reproduced the failure or observed the broken state.
- **Small, Surgical Diffs:** Keep edits scoped to the active ticket/feature branch; do not mix unrelated refactors.
- **Empirical Evidence Required:** Never claim a task is done unless you ran the verification command/tests/linter **after your final edit** and observed all checks pass without skipped assertions.
- **Canonical Data Consistency:** Follow `wiki/decisions/adr-001-canonical-domain-data.md` for shipment IDs (`SLC-YYYY-NNNN`), currency (`MYR` / `IDR`), corridors, and sample personas.

---

## 7. Git & GitHub Automation Policy

- **Branching:** Never develop directly on `main`. Always branch from updated `main` using `feat/<slug>`, `fix/<slug>`, `docs/<slug>`, or `chore/<slug>`.
- **Atomic Conventional Commits:** Commit one logical unit at a time using `<type>(<scope>): <imperative summary>` (`feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`). Never bundle unrelated changes in one commit.
- **Pull Requests:** Open PRs via `gh pr create` using `.github/pull_request_template.md` with empirical verification results.
- **Merging & Cleanup:** Verify `scripts/lint-workflow.ps1` and any relevant tests pass, then merge via `gh pr merge <number> --merge --delete-branch` and sync local `main`.
- **Windows PowerShell Safety:** Use `;` (never `&&` or `||`) and pass `--body-file` for multi-line PR descriptions.
