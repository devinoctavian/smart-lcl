# Ticket: `01 — Domain Types, 5-Role RBAC Guards, & AYU Assistant`

- **Parent Spec:** [SME Exporter Mobile App](../exporter-mobile-m3.md)
- **Branch:** `feat/exporter-mobile-m3`
- **Primary Role & Form-Factor:** Cross-Role Domain Core (consumed by Mobile App)

## Vertical Slice Goal
Implement canonical `ADR-001` domain calculations, shipment state machine, strict 5-role RBAC projection guards, and scoped AYU assistant responses backed by passing Vitest TDD suites.

## Tasks (TDD Red-Green-Refactor)
1. [ ] Write failing Vitest specs in `mobile/tests/tokens.test.ts`, `domain.test.ts`, `rbac.test.ts`, and `ayu.test.ts` (Red)
2. [ ] Implement `mobile/src/domain/`, `mobile/src/rbac/guards.ts`, `mobile/src/data/seed.ts`, and `mobile/src/services/ayuAssistant.ts` (Green)
3. [ ] Refactor shared helpers and verify 100% test pass + `tsc --noEmit` (Refactor)
