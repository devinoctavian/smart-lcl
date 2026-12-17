# Ticket: `02 — CFS Batam Tablet Receiving + Load Plan UI`

- **Parent Spec:** [Warehouse Operator CFS Tablet](../warehouse-cfs-tablet.md)
- **Branch:** `feat/warehouse-cfs-tablet`
- **Primary Role & Form-Factor:** Warehouse Operator (`Tablet`, `1024x768` & `768x1024`)

## Vertical Slice Goal
Build `mobile/app/warehouse/index.tsx` (50% Material 3 / 50% Flexport Latitude, `comfortable` 48px rows) with 3-pane landscape layout (`Incoming today (5)`, `Scan + measure` with `+0.20 CBM` mismatch alert, `Load plan 20GP` fill gauge + `Seal + mark loaded`), strict visual omission of all financial/customs fields, and live Chrome DevTools QA.

## Verification Evidence Required Before PR
- [ ] Live Chrome QA at `1024x768` and `768x1024` verifying mismatch → hold → seal flow and 0 console errors
- [ ] `npm run test:run`, `tsc --noEmit`, `export:web`, and `scripts/lint-workflow.ps1` pass after final edit
