# Ticket: `01 — Warehouse CFS Domain Math, Seal Guard, & RBAC Projection`

- **Parent Spec:** [Warehouse Operator CFS Tablet](../warehouse-cfs-tablet.md)
- **Branch:** `feat/warehouse-cfs-tablet`
- **Primary Role & Form-Factor:** Warehouse Operator (CFS)

## Vertical Slice Goal
Implement `mobile/src/domain/warehouse.ts`, `WarehouseShipmentView` / `assertCanModifyWarehouseLoadPlan` in `mobile/src/rbac/guards.ts`, canonical 5-lot Batam CFS seed data, and `WarehouseStore.tsx` backed by failing-first Vitest specs in `mobile/tests/warehouse.test.ts`.

## Tasks (TDD Red-Green-Refactor)
1. [ ] Write failing Vitest tests in `mobile/tests/warehouse.test.ts` covering container fill %, mismatch tolerance, seal guard, and strict RBAC field exclusion (Red)
2. [ ] Implement `warehouse.ts`, `guards.ts` overloads, `warehouseSeed.ts`, and `WarehouseStore.tsx` (Green)
3. [ ] Verify `npm run test:run` and `tsc --noEmit` pass with zero errors (Refactor)
