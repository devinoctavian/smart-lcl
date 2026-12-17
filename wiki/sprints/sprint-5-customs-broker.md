# Sprint 5 Summary — Epic 3: Customs Broker PPJK Desktop

Spec: [Epic 3 Specification](../../specs/customs-broker-desktop.md) | Stack ADR: [ADR-002](../decisions/adr-002-mobile-tech-stack.md) | Design System: [Material 3 + Flexport Latitude](../design/design-system.md).

---

## 1. Delivered Scope (`feat/customs-broker-desktop`)
- **Customs Filing & Audit Domain (`mobile/src/domain/broker.ts`):**
  - `isValidHsCode` validating canonical HS codes (`6208.21`, `5208.32`) and rejecting flagged/incomplete codes (`6208 ???`).
  - `canSubmitCustomsFiling` blocking CEISA 4.0 filing when HS is flagged, docs are missing (`Required`), or case is already cleared.
  - `correctHsCode` & `submitToCeisa` emitting frozen immutable `CustomsAuditEntry` records (`HS_CODE_CORRECTED`, `SUBMITTED_CEISA_4_0` with generated `PEB-2026-...`).
- **Broker RBAC (`mobile/src/rbac/guards.ts`):**
  - Typed `BrokerShipmentView` projection stripping `quoteTotalMYR`, `ratePerCbmMYR`, `exporterMarginMYR`, `platformCommissionMYR`, `exporterBankAccount`, `landedCost`, and `containerLoadPlan`.
  - Unassigned cases (`SLC-2026-0499` assigned to `ppjk-andi`) excluded from `ppjk-sari` queue and throw `RbacForbiddenError (403)` on direct projection.
  - `assertCanEditFiledCustoms` blocks `ADMIN`, `EXPORTER`, `WAREHOUSE`, and `IMPORTER` (`403`).
- **Customs Broker Desktop UI (`mobile/app/broker/index.tsx`) & Shared Role Switcher (`mobile/src/components/RoleSwitcherModal.tsx`):**
  - **35% Material 3 / 65% Flexport Latitude**, `compact` (`36px`) dense queue rows, `.tabular-nums`, Light & Dark M3 themes.
  - Desktop `NavigationRail` (`Cases`, `Documents`, `Filing`, `Audit trail`), exception-first queue pinning `SLC-2026-0412` (`HS Flagged`), split-pane auto-built Commercial Invoice & Packing List, HS correction + guarded `Submit to CEISA 4.0`, and immutable Audit trail panel.

---

## 2. Empirical Verification Evidence
- `npm run test:run` (Vitest): **6 test files / 31 tests passed** (`broker.test.ts` 7, `warehouse.test.ts` 5, `tokens.test.ts` 3, `domain.test.ts` 8, `rbac.test.ts` 5, `ayu.test.ts` 3).
- `npx tsc --noEmit`: **0 errors**.
- `EXPO_NO_TELEMETRY=1 npm run export:web`: **910 modules** bundled cleanly into `mobile/dist/`.
- **Live Browser QA (`http://127.0.0.1:4173/` via Chrome DevTools `127.0.0.1:9222`):**
  - **Desktop (`1440×900`):** **PASS** — `NavigationRail`, dense queue, split-pane docs, HS triage (`6208 ???` → `6208.21` → `HS_CODE_CORRECTED`), `Submit to CEISA 4.0` (`CLEARED`, `PEB-2026-041288`, `SUBMITTED_CEISA_4_0`), Dark Mode toggle, `SLC-2026-0499` strictly absent, zero `MYR`/payment/commission/load-plan UI.
  - **Mobile Header Spot-Check (`390×844`):** **PASS** — `Roles` button & `Dark` toggle fit cleanly without overlap or horizontal overflow.
  - **Console & Network:** **0 console errors**, **0 failed requests** (`18/18` HTTP `200`).
