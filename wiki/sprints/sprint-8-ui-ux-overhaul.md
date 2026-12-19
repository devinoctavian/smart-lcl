# Sprint 8 — Premium UI/UX Overhaul ("Maritime Fintech Precision")

Related: [Design System v2](../design/design-system.md) | [RBAC Matrix](../domain/rbac-matrix.md) | [ADR-001](../decisions/adr-001-canonical-domain-data.md).

## Summary
Overhauled the entire Smart LCL cross-platform UI/UX across **Design System v2** and all **5 Release 1 roles** via 7 atomic vertical-slice PRs:

| PR | Branch | Scope |
| :--- | :--- | :--- |
| PR #12 | `feat/design-system-v2-tokens` | Design System v2 tokens (`tokens.json` ↔ `tokens.css` ↔ `tokens.ts`), WCAG AA contrast fixes, `statusDark`, fonts (`Plus Jakarta Sans` + `Inter` + `JetBrains Mono`), and core primitives + 4 SVG anchors |
| PR #13 | `feat/exporter-ux-home-tracking` | Floating glass M3 tab bar, Exporter Home `GradientHero`, Notification Center, Shipments search/filter cards, and `ShipmentDetailSheet` with SVG route map & 8-stage timeline |
| PR #14 | `feat/exporter-ux-book-ayu-docs` | 4-step Book LCL Wizard (isometric SVG cargo box, 20GP own-share bar, HS ATIGA helper), docked AYU Chat with rich embedded cards (`ayuAssistant.ts`), and Document Vault `DonutGauge` + Preview Sheet |
| PR #15 | `feat/warehouse-ux-tablet-cockpit` | Two-pane CFS Tablet Cockpit, Barcode Scan Overlay, Booked vs Measured diff card (`+0.20 CBM`), `60px` tablet actions, interactive `ContainerBayVisualizer`, and Seal Confirmation Sheet |
| PR #16 | `feat/broker-ux-desktop-workbench` | Working collapsible `NavigationRail`, KPI triage filter strip, `36px` `DataTable`, split-pane Invoice vs Packing List workbench, HS tariff preview, CEISA 4.0 pre-flight modal, and scoped Audit Log |
| PR #17 | `feat/importer-ux-mobile-web` | Zero-install verified-link microsite, live vessel `MaritimeRouteMap`, `LandedCostWaterfall`, FPX/Card duty checkout sheet, and Delivery Photo Proof receipt confirmation |
| PR #18 | `feat/admin-ux-command-center` | Working 6-section `NavigationRail`, KPI bento tiles with sparklines, Corridor Utilisation chart, Consolidator Approval drawer, Multi-Corridor Pricing Matrix + live simulator, side-by-side Dispute Split-View with Privacy-Shield masking, Read-Only Customs Audit, and Report Export preview |

## Key Quality & Bug Fixes
- Eliminated all developer/debug chrome (`"Roles"`, `"* RBAC"`, `"(ADR-001)"`, `"Dense 36px"`, `"(Simulate)"`) in favor of an executive `WorkspaceTrigger` & `WorkspaceSwitcherSheet`.
- Fixed non-functional desktop `NavigationRail` on Broker and Admin dashboards.
- Fixed Broker audit log scoping (`caseAuditEntries` per selected case).
- Fixed Admin pricing editor so **all corridors** (`Batam → Pasir Gudang` and `Jakarta → Port Klang`) are selectable & editable.
- Fixed Admin dispute comparison to render side-by-side on desktop.
- Fixed AYU chat composer scrolling away inside `ScrollView`.
- Preserved 100% of 5-Role RBAC invariants, pure-TS `tokens.ts`, and `tokens.json` ↔ `tokens.ts` parity.

## Verification
- Vitest: 8 test files / 43 tests passed (including extended `tokens.test.ts` and `ayu.test.ts`).
- TypeScript: `tsc --noEmit` 0 errors.
- Expo Web static export: clean bundle into `mobile/dist/`.
- Workflow linter: `scripts/lint-workflow.ps1` passed.
