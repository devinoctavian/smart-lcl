# Ticket: `01 — Customs Filing Domain, Audit Log, & Broker RBAC`

- **Parent Spec:** [Customs Broker PPJK Desktop](../customs-broker-desktop.md)
- **Branch:** `feat/customs-broker-desktop`
- **Primary Role & Form-Factor:** Customs Broker (PPJK)

## Vertical Slice Goal
Implement `mobile/src/domain/broker.ts`, `BrokerShipmentView` overloads in `mobile/src/rbac/guards.ts`, canonical 5-case broker seed data (`4` assigned to `ppjk-sari` + `1` unassigned `SLC-2026-0499`), and `BrokerStore.tsx` backed by failing-first Vitest specs in `mobile/tests/broker.test.ts`.

## Tasks (TDD Red-Green-Refactor)
1. [ ] Write failing Vitest tests in `mobile/tests/broker.test.ts` covering HS validation, submission blockers, audit log entries, unassigned `403`, and stripped payment/commission fields (Red)
2. [ ] Implement `broker.ts`, `guards.ts` overloads, `brokerSeed.ts`, and `BrokerStore.tsx` (Green)
3. [ ] Verify `npm run test:run` and `tsc --noEmit` pass with 0 errors (Refactor)
