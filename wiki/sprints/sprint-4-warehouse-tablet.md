# Sprint 4 Summary — Epic 2: Warehouse Operator CFS Tablet

Spec: [Epic 2 Specification](../../specs/warehouse-cfs-tablet.md) | Stack ADR: [ADR-002](../decisions/adr-002-mobile-tech-stack.md) | Design System: [Material 3 + Flexport Latitude](../design/design-system.md).

---

## 1. Delivered Scope (`feat/warehouse-cfs-tablet`)
- **Warehouse CFS Domain (`mobile/src/domain/warehouse.ts`):**
  - `DEFAULT_20GP_CAPACITY_CBM = 28.0`, `calculateContainerFillPct`, `getContainerFillTier` (`low < 60%`, `optimal 60–90%`, `nearFull >= 91%`).
  - `recordWarehouseMeasurement` flagging `+0.20 CBM` mismatch (`Declared 1.20 CBM` vs `Measured 1.40 CBM`) when variance exceeds `0.05 CBM`.
  - `canSealContainer` blocking container sealing when empty or when any assigned lot has an unresolved mismatch.
- **Warehouse RBAC (`mobile/src/rbac/guards.ts`):**
  - Typed `WarehouseShipmentView` projection stripping `quoteTotalMYR`, `ratePerCbmMYR`, `exporterMarginMYR`, `platformCommissionMYR`, `exporterBankAccount`, `landedCost`, and `documents`.
  - `assertCanModifyWarehouseLoadPlan` (allows `WAREHOUSE`, throws `403` for `EXPORTER`); `assertCanEditFiledCustoms` blocks `WAREHOUSE` (`403`).
- **CFS Batam Tablet UI (`mobile/app/warehouse/index.tsx`):**
  - **50% Material 3 / 50% Flexport Latitude**, `comfortable` (`48px`) rows, `>= 48px` touch targets, `.tabular-nums`, Light & Dark mode.
  - Responsive 3-pane landscape layout (`1024×768`) + stacked portrait layout (`768×1024`): `Incoming today (5)` queue, `Scan + measure` with simulated barcode scan & `+0.20 CBM` alert, and `Load plan 20GP` fill gauge + `Seal + mark loaded`.

---

## 2. Empirical Verification Evidence
- `npm run test:run` (Vitest): **5 test files / 24 tests passed** (`warehouse.test.ts` 5, `tokens.test.ts` 3, `domain.test.ts` 8, `rbac.test.ts` 5, `ayu.test.ts` 3).
- `npx tsc --noEmit`: **0 errors**.
- `EXPO_NO_TELEMETRY=1 npm run export:web`: **904 modules** bundled cleanly into `mobile/dist/`.
- **Live Multi-Viewport Browser QA (`http://127.0.0.1:4173/` via Chrome DevTools `127.0.0.1:9222`):**
  - **Tablet Landscape (`1024×768`):** **PASS** — 3-pane layout, zero overlap/overflow, zero financial/MYR/customs controls, full `Simulate Barcode Scan` → `Flag mismatch` (seal blocked) → `Hold Mismatch Lot` (82% fill) → `Seal + mark loaded` (`Sealed & Loaded`) → Dark Mode toggle.
  - **QA Polish & Re-check (`1024×768`):** Fixed `0420` block wrap (`minWidth: 44`) and sealed Dark Mode text contrast (`#1A7A41` on `#E8FBF0`); re-verified **0 truncation**, crisp contrast, **0 console errors**, **0 failed network requests**.
  - **Tablet Portrait (`768×1024`):** **PASS** — clean stacked layout with zero overlap or horizontal overflow.
