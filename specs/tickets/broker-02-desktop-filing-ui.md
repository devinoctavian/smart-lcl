# Ticket: `02 — Role Switcher & Customs Broker PPJK Desktop UI`

- **Parent Spec:** [Customs Broker PPJK Desktop](../customs-broker-desktop.md)
- **Branch:** `feat/customs-broker-desktop`
- **Primary Role & Form-Factor:** Customs Broker (`Desktop`, `1440x900`)

## Vertical Slice Goal
Add `RoleSwitcherModal.tsx` across app headers, then build `mobile/app/broker/index.tsx` (35% Material 3 / 65% Flexport Latitude, `compact` 36px rows, M3 `NavigationRail`, split-pane Invoice vs Packing List, HS correction `6208 ???` → `6208.21`, `Submit to CEISA 4.0`, and immutable audit log) with live `1440x900` Chrome QA.

## Verification Evidence Required Before PR
- [ ] Live Chrome QA at `1440x900` verifying HS correction → CEISA 4.0 clearance → audit log and zero `MYR`/unassigned leaks
- [ ] `npm run test:run`, `tsc --noEmit`, `export:web`, and `scripts/lint-workflow.ps1` pass after final edit
