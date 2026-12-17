# Ticket: `02 — Platform Admin Operations Desktop UI & Full 5-Role Switcher`

- **Parent Spec:** [Platform Admin Operations Desktop](../admin-operations-desktop.md)
- **Branch:** `feat/admin-operations-desktop`
- **Primary Role & Form-Factor:** Platform Admin (`Desktop`, `1440x900`)

## Vertical Slice Goal
Unlock `Platform Admin (Desktop)` in `RoleSwitcherModal.tsx` (completing all 5 Release 1 roles) and build `mobile/app/admin/index.tsx` (35% Material 3 / 65% Flexport Latitude, M3 `NavigationRail`, KPI cards, consolidator approvals, pricing/commission rules, disputes split-view, masked cargo / read-only customs table, and monthly report export) with live `1440x900` Chrome QA.

## Verification Evidence Required Before PR
- [ ] Live Chrome QA at `1440x900` verifying approval, pricing rule save, dispute resolution → automatic cargo re-masking, report export, Dark Mode, and 0 console errors
- [ ] `npm run test:run`, `tsc --noEmit`, `export:web`, and `scripts/lint-workflow.ps1` pass after final edit
