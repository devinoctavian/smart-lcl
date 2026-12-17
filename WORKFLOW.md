# Smart LCL — End-to-End Unified Engineering Workflow

This playbook explains how **LLM Wiki (Andrej Karpathy)**, **Matt Pocock Skills**, **gstack**, **pstack**, **Material 3 Design Kit (Figma Community)**, and **Flexport Latitude Design System** operate together as one cohesive workflow in `smart-lcl`.

---

## 1. Unified Workflow Architecture

```text
+===========================================================================+
| LAYER 0 (CONTINUOUS): LLM WIKI (Karpathy)                                 |
|   raw/ (Immutable PDFs, Specs, Baseline Prototypes)                       |
|     ──[Ingest]──▶ wiki/ (Personas, RBAC Matrix, Glossary, ADRs, Design)   |
|     ◀──[Lint]──── scripts/lint-workflow.ps1 + contradiction audits        |
+===========================================================================+
                                      |
                                      v
  [1. SCOPE]        scope-office-hours (gstack)
                    └─ Enforce Release 1 boundaries (5 roles; defer drivers/shipping lines)
                                      |
                                      v
  [2. SPEC & MODEL] grill-and-spec + domain-modeling (Matt Pocock)
                    └─ Resolve edge cases, lock RBAC & domain invariants in specs/
                                      |
                                      v
  [3. SLICE & UX]   slice-to-tickets (Matt Pocock) + design-review (gstack)
                    └─ Vertical tracer bullets + Material 3 + Flexport Latitude gate
                                      |
                                      v
  [4. BUILD]        tdd-implement (Matt Pocock + pstack)
                    └─ Reproduce first, Red-Green-Refactor, small surgical diffs
                                      |
                                      v
  [5. VERIFY & QA]  verify-and-interrogate (pstack) + multi-viewport-qa (gstack)
                    └─ Adversarial RBAC audit + live browser QA (Mobile/Tablet/Desktop)
                                      |
                                      v
  [6. SHIP & LEARN] ship-pr + llm-wiki (Matt Pocock + Karpathy)
                    └─ Atomic commits, PR + empirical proof, merge, update wiki/
```

---

## 2. Skill Invocation Matrix

| Stage | Skill Path | Trigger / When to Use | Primary Outputs |
| :--- | :--- | :--- | :--- |
| Layer 0 | `.agents/skills/llm-wiki/SKILL.md` | New PDF/doc/prototype added, or end of sprint | Updated `wiki/*.md`, `wiki/lint/*.md`, `wiki/decisions/adr-*.md` |
| 1. Scope | `.agents/skills/scope-office-hours/SKILL.md` | Starting any new epic or feature request | Scope verdict (In-Release-1 vs Deferred) |
| 2. Spec | `.agents/skills/grill-and-spec/SKILL.md` | Ambiguous requirements or cross-role flow | `specs/<feature>.md` |
| 2. Model | `.agents/skills/domain-modeling/SKILL.md` | New calculations, state machines, or RBAC rules | Types, invariants, state transitions in `specs/` |
| 3. Slice | `.agents/skills/slice-to-tickets/SKILL.md` | Turning a spec into branch-sized tasks | Vertical tracer-bullet tickets (`specs/tickets/`) |
| 3. Design | `.agents/skills/design-review/SKILL.md` | Any UI screen, component, or Figma import | Design review pass/fail against M3 + Latitude |
| 4. Build | `.agents/skills/tdd-implement/SKILL.md` | Implementing a ticket or fixing a bug | Failing test -> minimal implementation -> green suite |
| 5. Audit | `.agents/skills/verify-and-interrogate/SKILL.md` | Before opening or merging a PR | Adversarial RBAC, edge-case & token audit report |
| 5. QA | `.agents/skills/multi-viewport-qa/SKILL.md` | Any UI change before PR merge | Real-browser QA across `390x844`, `1024x768`, `1440x900` |
| 6. Ship | `.agents/skills/ship-pr/SKILL.md` | Ready to commit, open PR, merge, and handoff | Atomic commits, GitHub PR, `--merge --delete-branch` |

---

## 3. Role-to-Interface & Design System Blend Table

Smart LCL combines **Material 3 Design Kit** (adaptive layout, tonal color system, typography, state layers, 48dp accessibility) with **Flexport Latitude** (logistics exception triage, high-density tables, tabular numbers, split-pane document verification):

| Smart LCL Role | Form-Factor & Viewport | M3 : Latitude Blend | Row Density | Key UI Patterns |
| :--- | :--- | :---: | :--- | :--- |
| **SME Exporter** | Mobile App (`390x844`) | **70% M3 / 30% Latitude** | `spacious` (56px) | M3 Bottom Nav, Stepper Quote Flow, AYU Chat Sheet, Live Tracking Card |
| **Malaysian Importer** | No-Install Mobile Web (`390x844`) | **70% M3 / 30% Latitude** | `spacious` (56px) | Tokenized Link View, Landed Cost Breakdown (Freight + Duty + SST), Photo Receipt |
| **Warehouse Operator (CFS)** | Tablet (`1024x768`) | **50% M3 / 50% Latitude** | `comfortable` (48px) | Camera Scan Card, Size Mismatch Banner (`+0.2 CBM`), 20GP Container Fill Gauge |
| **Customs Broker (PPJK)** | Desktop Web (`1440x900`) | **35% M3 / 65% Latitude** | `compact` (36px) | Dense Case Queue, Side-by-Side Invoice vs Packing List, Flagged HS Code Triage, CEISA 4.0 Audit Log |
| **Platform Admin** | Desktop Web (`1440x900`) | **35% M3 / 65% Latitude** | `compact` (36px) | KPI Cards + Exception Alerts, Approval Queue, Pricing/Commission Matrix, Masked Dispute Drawer |

---

## 4. Automated Git & GitHub PR Lifecycle

Every feature or fix follows a clean, auditable branch-and-PR loop against `https://github.com/devinoctavian/smart-lcl.git`:

1. **Sync `main` & create feature branch:**
   ```powershell
   git checkout main
   git pull origin main
   git checkout -b feat/<feature-slug>
   ```
2. **Make atomic Conventional Commits:**
   - Stage only files belonging to one logical change (`feat`, `fix`, `docs`, `chore`, `test`, `ci`, `refactor`).
   - Example: `feat(exporter): add CBM quote calculator with tabular numerals`
3. **Run pre-PR checks locally:**
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/lint-workflow.ps1
   ```
4. **Push branch & open PR via `gh`:**
   - Write PR summary & empirical verification output to a temporary markdown file and pass `--body-file` (safe in Windows PowerShell 5.1).
   ```powershell
   git push -u origin feat/<feature-slug>
   gh pr create --base main --head feat/<feature-slug> --title "<type>(<scope>): <summary>" --body-file <path-to-body.md>
   ```
5. **Merge PR & clean up branch:**
   ```powershell
   gh pr merge <pr-number> --merge --delete-branch
   git checkout main
   git pull origin main
   ```
   *(Using `--merge` preserves atomic commit granularity on `main` while keeping a clear feature-PR merge boundary.)*

---

## 5. Anti-Patterns to Avoid

1. **Do NOT mix full `gstack` lifecycle hooks with `pstack /poteto-mode`:** Both try to take over top-level orchestration, creating conflicting loops and review fatigue. Use our modular `.agents/skills/` instead.
2. **Do NOT duplicate planning passes:** Use `grill-and-spec` + `domain-modeling` for functional/domain specs, and `design-review` strictly for UI/UX & token compliance.
3. **Do NOT modify `raw/`:** Original PDFs, regulations, and snapshots are immutable. Record contradictions and canonical fixes in `wiki/lint/` and `wiki/decisions/`.
4. **Do NOT batch unrelated edits into giant commits or bypass PRs:** Keep every commit atomic and every merge traceable through a PR.
5. **Do NOT claim "Done" without fresh empirical proof:** Re-run `scripts/lint-workflow.ps1`, unit tests, or browser checks *after* the final edit.
