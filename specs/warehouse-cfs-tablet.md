# Feature Specification: Warehouse Operator CFS Tablet (Epic 2)

- **Feature Slug:** `warehouse-cfs-tablet`
- **Target Branch:** `feat/warehouse-cfs-tablet`
- **Release Scope:** Release 1 — Warehouse Operator (Consolidator CFS Staff · Tablet at CFS Warehouse)
- **Authoritative References:**
  - [Personas & Interfaces](../wiki/domain/personas-and-interfaces.md)
  - [RBAC Matrix](../wiki/domain/rbac-matrix.md)
  - [Shipment Lifecycle](../wiki/domain/shipment-lifecycle.md)
  - [Material 3 + Flexport Latitude Design System](../wiki/design/design-system.md)
  - [ADR-001 Canonical Domain Data](../wiki/decisions/adr-001-canonical-domain-data.md)
  - [ADR-002 Mobile-First Tech Stack](../wiki/decisions/adr-002-mobile-tech-stack.md)

## 1. Problem & User Goal
Warehouse operators at CFS Batam currently rely on spreadsheets for 20GP container load plans and struggle when exporter-declared dimensions diverge from physical cartons (`Declared 1.20 CBM` vs `Measured 1.40 CBM` = `+0.20 CBM`). This causes half-empty containers and rework.
This feature implements the **CFS Batam | Receiving + loading** tablet interface matching `Op P1–P4` and Sprint 2 Page 6:
1. **`Incoming today (5)` Queue:** Pins `SIZE_MISMATCH_ALERT` lots to the top.
2. **`Scan + measure`:** Simulated label scan, declared vs measured CBM/kg comparison, high-contrast `+0.20 CBM` mismatch alert, `Flag mismatch`, `Hold Mismatch Lot`, and `Approve & Load`.
3. **`Load plan 20GP`:** Visual bay allocation + color-coded fill gauge (`86% full`, `28.00 CBM` max practical capacity), seal-guard preventing sealing while unresolved mismatches remain inside the container, and **`Seal + mark loaded`** CTA.

## 2. Scope & Out-of-Scope Boundaries
- **In Scope:** Warehouse CFS domain math (`calculateContainerFillPct`, `getContainerFillTier`, `recordWarehouseMeasurement`, `canSealContainer`), `WarehouseShipmentView` RBAC projection + `assertCanModifyWarehouseLoadPlan`, and multi-pane Tablet UI (`1024×768` & `768×1024`).
- **Explicitly Out of Scope:** Drivers, shipping lines, Customs Broker Desktop (`Epic 3`), Malaysian Importer Web (`Epic 4`), Admin Desktop (`Epic 5`).

## 3. Domain Model & State Invariants
- `DEFAULT_20GP_CAPACITY_CBM = 28.0` practical CBM for a 20GP container.
- `getContainerFillTier(pct)`: `< 60%` → `'low'`, `60–90%` → `'optimal'`, `>= 91%` → `'nearFull'`.
- `canSealContainer(lots)`: blocks sealing (`allowed: false`) if zero lots are assigned OR any assigned lot has `state === 'SIZE_MISMATCH_ALERT'` or `detectSizeMismatch(declaredCbm, measuredCbm).hasMismatch === true`.

## 4. 5-Role RBAC Contract
| Role | Allowed Data & Actions | Strictly Denied / Masked |
| :--- | :--- | :--- |
| **Warehouse Operator (CFS)** | Incoming cargo queue, physical CBM/kg measurements, 20GP load plan, flag mismatch, seal container | Exporter quotes/MYR pricing (`quoteTotalMYR`, `ratePerCbmMYR`), `exporterMarginMYR`, `platformCommissionMYR`, `exporterBankAccount`, `landedCost`, customs filing edits (`403`) |
| **SME Exporter** | Own shipments & quotes | Cannot modify Warehouse 20GP load plan (`403`) |
| **Customs Broker (PPJK)** | Assigned customs filings | Cannot mutate container seal/load plan |

## 5. Design System Requirements (M3 + Flexport Latitude)
- **Form-Factor & Viewport:** Tablet (`1024x768` landscape 3-pane, `768x1024` portrait stacked).
- **M3 : Latitude Ratio & Density:** **50% Material 3 / 50% Flexport Latitude**, `comfortable` (`48px`) rows, `>= 48px` touch targets, `.tabular-nums`, Light & Dark mode.

## 6. Acceptance Criteria & Verification Plan
- [ ] `mobile/tests/warehouse.test.ts` Vitest TDD suite passing
- [ ] `npx tsc --noEmit` passes with 0 errors and `npm run export:web` succeeds
- [ ] Live multi-viewport browser QA at `1024x768` and `768x1024` with 0 console errors and 0 MYR/payment leaks
- [ ] `scripts/lint-workflow.ps1` exits `0`
