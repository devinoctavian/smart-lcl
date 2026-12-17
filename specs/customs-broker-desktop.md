# Feature Specification: Customs Broker PPJK Desktop (Epic 3)

- **Feature Slug:** `customs-broker-desktop`
- **Target Branch:** `feat/customs-broker-desktop`
- **Release Scope:** Release 1 — Customs Broker (PPJK · Desktop Web Dashboard)
- **Authoritative References:**
  - [Personas & Interfaces](../wiki/domain/personas-and-interfaces.md)
  - [RBAC Matrix](../wiki/domain/rbac-matrix.md)
  - [Shipment Lifecycle](../wiki/domain/shipment-lifecycle.md)
  - [Material 3 + Flexport Latitude Design System](../wiki/design/design-system.md)
  - [ADR-001 Canonical Domain Data](../wiki/decisions/adr-001-canonical-domain-data.md)
  - [ADR-002 Mobile-First Tech Stack](../wiki/decisions/adr-002-mobile-tech-stack.md)

## 1. Problem & User Goal
Customs brokers (PPJK) currently retype exporter data from paper invoices, where one wrong HS code holds an entire shared LCL container.
This feature implements the **Customs filing | Case list** desktop interface matching `Br P1–P4` and Sprint 2 Page 6:
1. **Exception-First Case Queue:** Assigned cases only (`ppjk-sari`), pinning `HS_FLAGGED` (`SLC-2026-0412`) at the top in dense `compact` (`36px`) rows.
2. **Split-Pane Document Pack:** Side-by-side **Commercial Invoice** & **Packing List** auto-built from exporter data.
3. **HS Code Correction:** High-contrast triage alert (`Item 3: Batik cotton — HS code: 6208 ???`), inline correction (`6208.21`), and **`Confirm corrected HS`** CTA.
4. **CEISA 4.0 / uCustoms Filing + Immutable Audit Trail:** Guarded **`Submit to CEISA 4.0`** CTA generating `PEB-2026-...` and appending immutable `CustomsAuditEntry` rows.

## 2. Scope & Out-of-Scope Boundaries
- **In Scope:** `isValidHsCode`, `canSubmitCustomsFiling`, `correctHsCode`, `submitToCeisa`, `BrokerShipmentView` RBAC projection, shared `RoleSwitcherModal`, and Desktop `1440×900` UI (`NavigationRail` + split workbench).
- **Explicitly Out of Scope:** Drivers, shipping lines, Malaysian Importer Mobile Web (`Epic 4`), Platform Admin Desktop (`Epic 5`).

## 3. Domain Model & State Invariants
- `isValidHsCode(code)`: accepts `^\d{4}\.\d{2}(\.\d{2})?$` (e.g., `6208.21`, `6208.21.00`); rejects `6208 ???`, empty, or partial codes.
- `canSubmitCustomsFiling(caseView)`: blocks if `hsFlagged === true`, `!isValidHsCode(hsCode)`, any doc is `Required`, or `state === 'CUSTOMS_CLEARED'`.
- Every HS correction and CEISA 4.0 submission appends an immutable `CustomsAuditEntry`.

## 4. 5-Role RBAC Contract
| Role | Allowed Data & Actions | Strictly Denied / Masked |
| :--- | :--- | :--- |
| **Customs Broker (PPJK)** | Assigned cases only, doc pack review, HS correction, CEISA 4.0 submit, read audit log | Unassigned cases (`403`, e.g., `SLC-2026-0499`), payments (`quoteTotalMYR`, `ratePerCbmMYR`), `exporterMarginMYR`, `platformCommissionMYR`, `exporterBankAccount`, `landedCost`, `containerLoadPlan` |
| **Platform Admin** | Read-only view of filed customs | Cannot mutate/submit customs (`assertCanEditFiledCustoms` throws `403`) |

## 5. Design System Requirements (M3 + Flexport Latitude)
- **Form-Factor & Viewport:** Desktop Web (`1440x900`, `large` breakpoint).
- **M3 : Latitude Ratio & Density:** **35% Material 3 / 65% Flexport Latitude**, `compact` (`36px` dense rows), M3 `NavigationRail`, `.tabular-nums`, Light & Dark mode.

## 6. Acceptance Criteria & Verification Plan
- [ ] `mobile/tests/broker.test.ts` Vitest TDD suite passing
- [ ] `npx tsc --noEmit` passes with 0 errors and `npm run export:web` succeeds
- [ ] Live Chrome QA at `1440x900` (and `390x844` Roles button spot-check) with 0 console errors
- [ ] `scripts/lint-workflow.ps1` exits `0`
