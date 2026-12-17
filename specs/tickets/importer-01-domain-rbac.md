# Ticket: `01 — Importer Link Token, Duty Payment, Receipt Guard, & RBAC`

- **Parent Spec:** [Malaysian Importer Mobile Web](../importer-mobile-web.md)
- **Branch:** `feat/importer-mobile-web`
- **Primary Role & Form-Factor:** Malaysian Importer (Buyer)

## Vertical Slice Goal
Implement `mobile/src/domain/importer.ts`, `ImporterShipmentView` + `assertCanConfirmImporterReceipt` in `mobile/src/rbac/guards.ts`, canonical `importerSeed.ts`, and `ImporterStore.tsx` backed by failing-first Vitest specs in `mobile/tests/importer.test.ts`.

## Tasks (TDD Red-Green-Refactor)
1. [ ] Write failing Vitest tests in `mobile/tests/importer.test.ts` covering token resolution (`403` on invalid/other buyer), duty payment, receipt guard, and strict RBAC field exclusion (Red)
2. [ ] Implement `importer.ts`, `guards.ts` overloads, `importerSeed.ts`, and `ImporterStore.tsx` (Green)
3. [ ] Verify `npm run test:run` and `tsc --noEmit` pass with 0 errors (Refactor)
