# Ticket: `02 — Expo Router App Shell & Material 3 Light/Dark Theme`

- **Parent Spec:** [SME Exporter Mobile App](../exporter-mobile-m3.md)
- **Branch:** `feat/exporter-mobile-m3`
- **Primary Role & Form-Factor:** SME Exporter (`Mobile`, `390x844`)

## Vertical Slice Goal
Scaffold the Expo React Native TypeScript project in `mobile/`, synchronize Material 3 + Flexport Latitude design tokens (`tokens.ts`), and build the 5-tab M3 `NavigationBar` shell with Light/Dark theme switching.

## Design Tokens & UX Requirements
- **M3 : Latitude Blend:** 70% Material 3 / 30% Flexport Latitude
- **Row Density:** `spacious` (`56px` rows, `>= 48px` touch targets)
- **Exception / Tabular Checks:** `fontVariant: ['tabular-nums']` utility & semantic status badges
