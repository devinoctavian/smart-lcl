# Sprint 3 Summary — Epic 1: SME Exporter Mobile App

Spec: [Epic 1 Specification](../../specs/exporter-mobile-m3.md) | Stack ADR: [ADR-002](../decisions/adr-002-mobile-tech-stack.md) | Design System: [Material 3 + Flexport Latitude](../design/design-system.md).

---

## 1. Delivered Scope (`feat/exporter-mobile-m3` & `fix/exporter-mobile-qa`)
- **Mobile-First Stack (`ADR-002`):** Scaffolded **Expo SDK 58 + React Native + TypeScript + Expo Router + React Native Web** inside `mobile/`.
- **Design Token Parity:** `mobile/src/theme/tokens.ts` mirrors `design-tokens/tokens.json` 1:1 with Light and Dark Material 3 color roles + Flexport Latitude status/density/fill tokens.
- **Typed Domain & 5-Role RBAC (`mobile/src/domain/`, `mobile/src/rbac/`):**
  - Canonical `SLC-YYYY-NNNN` IDs, `calculateVolumeCBM`, `calculateQuoteMYR`, `calculateLandedCost`, `detectSizeMismatch`, and state machine guards.
  - Strict 5-role projection & isolation (`EXPORTER`, `WAREHOUSE`, `BROKER`, `IMPORTER`, `ADMIN`) preventing cross-exporter leaks (`SLC-2026-0499`), warehouse/broker payment exposure, and Admin customs mutations.
- **5 Mobile Screens (`mobile/app/(tabs)/`):**
  1. `index.tsx` — Home (AYU greeting, Flexport Latitude missing-Form-D exception banner, live `SLC-2026-0412` tracking card, spot rate ticker)
  2. `shipments.tsx` — Filterable shipment queue with exception pinning & Live Tracking Timeline modal
  3. `book.tsx` — 3-step Cargo → Matched Container → Auto-filled Docs + Form D Upload → `Book + Pay` confirmation
  4. `ayu.tsx` — Scoped AYU assistant with quick prompts & deep links
  5. `documents.tsx` — Document vault (`All`, `Required`, `Pending`, `Verified`), live Form D upload resolution, Exporter profile, and Material 3 Dark/Light toggle

---

## 2. Empirical Verification Evidence
- `npm run test:run` (Vitest): **4 test files / 19 tests passed** (`tokens.test.ts` 3, `domain.test.ts` 8, `rbac.test.ts` 5, `ayu.test.ts` 3).
- `npx tsc --noEmit`: **0 errors**.
- `EXPO_NO_TELEMETRY=1 npm run export:web`: **899 modules** bundled cleanly into `mobile/dist/`.
- **Live Multi-Viewport Browser QA (`http://127.0.0.1:4173/` via Chrome DevTools `127.0.0.1:9222`):**
  - **Mobile (`390×844`):** **PASS** across all 5 tabs — Home (`AYU: Hi Rina`, Exception Banner for `SLC-2026-0311`, `SLC-2026-0412` live card, zero horizontal overflow), Shipments (`SLC-2026-0499` strictly absent; `SLC-2026-0412` IoT & 5-milestone modal opened/closed), Book (3-step wizard generated `SLC-2026-0418` confirmation), AYU (quick prompt tracking reply), Docs (Light & Dark M3 themes).
  - **QA Fix Applied & Re-verified (`fix/exporter-mobile-qa`):** Fixed `"Exporter RBAC"` pill overlap on `390px` Docs profile card (`mobile/app/(tabs)/documents.tsx`); re-verified cleanly in Light & Dark modes with **0 overlap**, **0 console errors**, and **0 failed network requests**.
  - **Tablet (`1024×768`):** **PASS** — clean centered responsive layout with zero overlapping elements or horizontal overflow.
