# Feature Specification: SME Exporter Mobile App (Epic 1)

- **Feature Slug:** `exporter-mobile-m3`
- **Target Branch:** `feat/exporter-mobile-m3`
- **Release Scope:** Release 1 — Primary User (Indonesian SME Exporter · Mobile App Android + iOS + Web Preview)
- **Authoritative References:**
  - [Personas & Interfaces](../wiki/domain/personas-and-interfaces.md)
  - [RBAC Matrix](../wiki/domain/rbac-matrix.md)
  - [Shipment Lifecycle](../wiki/domain/shipment-lifecycle.md)
  - [Material 3 + Flexport Latitude Design System](../wiki/design/design-system.md)
  - [ADR-001 Canonical Domain Data](../wiki/decisions/adr-001-canonical-domain-data.md)
  - [ADR-002 Mobile-First Tech Stack](../wiki/decisions/adr-002-mobile-tech-stack.md)

## 1. Problem & User Goal
Indonesian SME exporters (represented by **Rina, Batik Solo Workshop**, shipping `1.20 CBM / 340 kg` to Kuala Lumpur) currently wait days for chat quotes, guess export paperwork, and have zero live cargo visibility.
This feature implements the **5-tab Expo React Native Mobile App** covering the `Big P1–P6` storyboard:
- **Home:** AYU greeting, Flexport Latitude Exception-First alert for missing export documents, live tracking card (`SLC-2026-0412`), quick quote CTA, and market `MYR/CBM` rate ticker.
- **Shipments:** Filterable list of Rina's shipments with exception pinning and interactive live tracking timeline modal.
- **Book (3-Step Wizard):** Cargo volume/weight entry → AYU matched shared containers (fill % & `MYR/CBM`) → auto-filled document checklist + one-tap Form D upload + `Book + Pay` confirmation.
- **AYU:** Scoped AI assistant for tracking, missing certificates, quote estimates, and customs status.
- **Docs & Profile:** Document vault (`All`, `Verified`, `Required`, `Pending`) with live upload resolution, Exporter profile, and Light/Dark Material 3 theme toggle.

## 2. Scope & Out-of-Scope Boundaries
- **In Scope:** SME Exporter mobile interface, typed domain calculations, 5-role RBAC projection guards, AYU assistant service, M3 Light/Dark token parity.
- **Explicitly Out of Scope (Release 1 / Future Epics):** Drivers, direct shipping line EDI, Warehouse CFS Tablet UI (`Epic 2`), Customs Broker Desktop UI (`Epic 3`), Malaysian Importer Web Link (`Epic 4`), Admin Desktop UI (`Epic 5`).

## 3. Domain Model & State Invariants
- **Canonical Identifiers & Units (`ADR-001`):** `SLC-YYYY-NNNN`, `MYR` (plus `IDR` indicator), `CBM` (2 decimals), `kg`.
- **Calculations:** `calculateVolumeCBM`, `calculateQuoteMYR`, `calculateLandedCost`, `detectSizeMismatch` (tolerance `0.05 CBM`).
- **State Transitions:** Block `LOADED_SEALED` if unresolved size mismatch exists; block `CUSTOMS_CLEARED` if `HS_FLAGGED` or `MISSING_REQUIRED_DOC` is active.

## 4. 5-Role RBAC Contract
| Role | Allowed Data & Actions | Strictly Denied / Masked |
| :--- | :--- | :--- |
| **SME Exporter** | Own shipments, own CBM quotes, own document pack, AYU chat | Other exporters' cargo/prices (`SLC-2026-0499`), 20GP container load plan geometry, platform commission, customs filing mutations |
| **Warehouse Operator (CFS)** | Incoming cargo queue, physical measurement, 20GP load plan | Payments, quote totals, platform commission, exporter bank details, customs filing mutations |
| **Customs Broker (PPJK)** | Assigned customs cases, doc pack review, HS correction, CEISA 4.0 submit | Unassigned cases (`403`), payments, platform commission |
| **Malaysian Importer** | Own shipment link, live ETA, landed cost (`Freight + Duty + SST`), photo receipt | Exporter pricing/margin, other buyers' shipments, 20GP load plan |
| **Platform Admin** | Aggregate KPIs, approvals, pricing rules, disputes | Editing filed customs docs (`403` read-only), unmasked cargo details outside an open dispute |

## 5. Design System Requirements (M3 + Flexport Latitude)
- **Form-Factor & Viewport:** Mobile (`390x844` primary, responsive on `1024x768`).
- **M3 : Latitude Ratio & Density:** **70% Material 3 / 30% Flexport Latitude**, `spacious` (`56px` rows), `>= 48px` touch targets.
- **Required Tokens:** `mobile/src/theme/tokens.ts` synced 1:1 with `design-tokens/tokens.json` (`light` & `dark` M3 roles, `--lat-status-*`, `tabular-nums`).

## 6. Acceptance Criteria & Verification Plan
- [ ] Vitest unit & TDD tests for tokens parity, domain math/state machine, 5-role RBAC isolation, and AYU scoping
- [ ] TypeScript `tsc --noEmit` passes with 0 errors
- [ ] `npx expo export --platform web` builds cleanly
- [ ] Live browser QA across `390x844` (Mobile) and `1024x768` (Tablet) with 0 console errors
- [ ] `scripts/lint-workflow.ps1` exits `0`
