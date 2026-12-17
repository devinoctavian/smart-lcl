# Ticket: `02 — No-Install Malaysian Importer Mobile Web UI`

- **Parent Spec:** [Malaysian Importer Mobile Web](../importer-mobile-web.md)
- **Branch:** `feat/importer-mobile-web`
- **Primary Role & Form-Factor:** Malaysian Importer (`Mobile Web`, `390x844` & `1440x900`)

## Vertical Slice Goal
Enable `Malaysian Importer (Mobile Web)` in `RoleSwitcherModal.tsx` and build `mobile/app/importer/index.tsx` (70% Material 3 / 30% Flexport Latitude, `spacious` 56px rows, live vessel ETA, Landed Cost waterfall, `Docs (3)`, `Pay duties`, photo upload + `Confirm receipt`) with live `390x844` & `1440x900` Chrome QA.

## Verification Evidence Required Before PR
- [ ] Live Chrome QA at `390x844` and `1440x900` verifying duty payment → photo attach → `Confirm receipt` (`Delivered`) and zero margin/load-plan leaks
- [ ] `npm run test:run`, `tsc --noEmit`, `export:web`, and `scripts/lint-workflow.ps1` pass after final edit
