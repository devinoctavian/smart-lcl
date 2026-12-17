# Sprint 6 Summary — Epic 4: Malaysian Importer Mobile Web

Spec: [Epic 4 Specification](../../specs/importer-mobile-web.md) | Stack ADR: [ADR-002](../decisions/adr-002-mobile-tech-stack.md) | Design System: [Material 3 + Flexport Latitude](../design/design-system.md).

---

## 1. Delivered Scope (`feat/importer-mobile-web`)
- **No-Install Buyer Link Domain (`mobile/src/domain/importer.ts`):**
  - `resolveImporterLink` resolving authorized token (`tok-kl-0412` → `SLC-2026-0412`) and rejecting invalid/tampered tokens (`RbacForbiddenError 403`).
  - `payImportDuties` computing `Import Duty + SST` (`MYR 31.20`) and issuing `DUTY-MY-0412`.
  - `canConfirmImporterReceipt` & `confirmImporterReceipt` requiring both paid duties and photo proof before transitioning to `DELIVERED_PAID_OUT` and triggering exporter payout.
- **Importer RBAC (`mobile/src/rbac/guards.ts`):**
  - Typed `ImporterShipmentView` omitting `exporterMarginMYR`, `platformCommissionMYR`, `exporterBankAccount`, `ratePerCbmMYR`, `quoteTotalMYR`, `containerLoadPlan`, and filtering out internal `category === 'export'` docs (`Internal Margin Sheet`).
  - `assertCanConfirmImporterReceipt` blocking non-`IMPORTER` roles (`403`), and rejecting other buyers' shipments (`SLC-2026-0499`).
- **Malaysian Importer Mobile Web UI (`mobile/app/importer/index.tsx`):**
  - **70% Material 3 / 30% Flexport Latitude**, `spacious` (`56px`) rows, `>= 48px` touch targets, `.tabular-nums`, Light & Dark M3 themes.
  - Live vessel position & ETA, transparent Landed Cost waterfall (`Freight + Import duty + Sales tax (SST)`), `Docs (3)`, `Pay duties`, photo attachment, and `Confirm receipt`.

---

## 2. Empirical Verification Evidence
- `npm run test:run` (Vitest): **7 test files / 36 tests passed** (`importer.test.ts` 5, `broker.test.ts` 7, `warehouse.test.ts` 5, `tokens.test.ts` 3, `domain.test.ts` 8, `rbac.test.ts` 5, `ayu.test.ts` 3).
- `npx tsc --noEmit`: **0 errors**.
- `EXPO_NO_TELEMETRY=1 npm run export:web`: **915 modules** bundled cleanly into `mobile/dist/`.
- **Live Browser QA (`http://127.0.0.1:4173/` via Chrome DevTools `127.0.0.1:9222`):**
  - **Mobile (`390×844`):** **PASS** — clean top bar (`Your shipment SLC-2026-0412`, `Roles`, `Importer RBAC`, `Dark`), Landed Cost waterfall (`MYR 145.20`), `Docs (3)`, `SLC-2026-0499` & `Internal Margin Sheet` strictly absent, `Pay duties (MYR 31.20)` → `DUTY-MY-0412`, `Attach photo` → `Confirm receipt` (`Delivered`, `Receipt confirmed — Exporter payout triggered!`), Dark Mode crisp.
  - **Laptop (`1440×900`):** **PASS** — centered responsive card layout, zero overlap/overflow.
  - **Console & Network:** **0 console errors**, **0 failed requests** (`28/28` HTTP `200`).
