# Ticket: `01 — Admin Operations Domain, Pricing Bounds, Dispute Masking, & RBAC`

- **Parent Spec:** [Platform Admin Operations Desktop](../admin-operations-desktop.md)
- **Branch:** `feat/admin-operations-desktop`
- **Primary Role & Form-Factor:** Platform Admin

## Vertical Slice Goal
Implement `mobile/src/domain/admin.ts`, `AdminShipmentView` + `assertCanManageAdminOperations` in `mobile/src/rbac/guards.ts`, canonical `adminSeed.ts`, and `AdminStore.tsx` backed by failing-first Vitest specs in `mobile/tests/admin.test.ts`.

## Tasks (TDD Red-Green-Refactor)
1. [ ] Write failing Vitest tests in `mobile/tests/admin.test.ts` covering consolidator approvals, pricing bounds, dispute resolution, report generation, read-only customs (`403`), and masked-unless-disputed cargo (Red)
2. [ ] Implement `admin.ts`, `guards.ts` overloads, `adminSeed.ts`, and `AdminStore.tsx` (Green)
3. [ ] Verify `npm run test:run` and `tsc --noEmit` pass with 0 errors (Refactor)
