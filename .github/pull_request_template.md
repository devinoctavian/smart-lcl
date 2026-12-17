## 1. Summary (1-Minute Reviewer Brief)
<!-- Concise explanation of what changed, which Smart LCL role(s) it affects, and why. -->

- **Branch:** `feat/...`
- **Spec / Ticket:** `specs/...`
- **Primary Role(s):** <!-- SME Exporter / Warehouse Operator (CFS) / Customs Broker (PPJK) / Malaysian Importer / Platform Admin / Workflow & Infra -->

## 2. Design System Gate (Material 3 + Flexport Latitude)
- [ ] Uses semantic Material 3 color roles & typography scale from `design-tokens/tokens.json` / `tokens.css` (no raw unmapped hex codes)
- [ ] Follows Flexport Latitude patterns for logistics UI (exception-first triage, tabular numerals, role-appropriate table/card density)
- [ ] Minimum 48dp / 48px touch targets verified for Mobile & Tablet interfaces
- [ ] Role-appropriate M3 / Latitude blend ratio honored (see `wiki/design/design-system.md`) or N/A

## 3. RBAC & Domain Security Interrogation (5-Role Matrix)
- [ ] **SME Exporter:** Sees only own shipments, quotes, and documents; cannot see other exporters' cargo or container load plan
- [ ] **Warehouse Operator (CFS):** Sees cargo queue & load plan; no payments, commission, bank details, or customs filing edits
- [ ] **Customs Broker (PPJK):** Sees assigned cases only; no payments or commission
- [ ] **Malaysian Importer:** No-install link, own shipment only; no exporter pricing/margin or load plan
- [ ] **Platform Admin:** Read-only on filed customs documents (audit trail preserved); cargo detail masked unless dispute opened

## 4. Verification & Empirical Evidence (pstack + gstack)
<!-- Paste actual command outputs, test counts, and multi-viewport browser QA notes. Never claim pass without running checks after final edit. -->

- **Automated Checks / TDD / Linter:**
  - Command: `...`
  - Result: `...`
- **Multi-Viewport Browser QA (`390x844` Mobile / `1024x768` Tablet / `1440x900` Desktop):**
  - Notes / Screenshots: `...` or N/A

## 5. LLM Wiki Sync
- [ ] `raw/` remains untouched (strictly immutable)
- [ ] Relevant `wiki/` pages, ADRs, or `wiki/index.md` updated (or N/A for pure code fix)
- [ ] `scripts/lint-workflow.ps1` passes with exit code `0`
