# Ticket: `03 — Exporter Home, 3-Step Booking, Docs Vault, & Live Tracking`

- **Parent Spec:** [SME Exporter Mobile App](../exporter-mobile-m3.md)
- **Branch:** `feat/exporter-mobile-m3`
- **Primary Role & Form-Factor:** SME Exporter (`Mobile`, `390x844`)

## Vertical Slice Goal
Deliver all 5 interactive Exporter mobile screens (`Home`, `Shipments` + Live Tracking modal, `Book` 3-step wizard, `AYU` chat, and `Docs & Profile` with live exception resolution and Light/Dark toggle).

## Verification Evidence Required Before PR
- [ ] `npm run test:run` and `npx tsc --noEmit` pass after final edit
- [ ] `npx expo export --platform web` succeeds cleanly
- [ ] Multi-viewport browser QA (`390x844` and `1024x768`) passes with 0 console errors
