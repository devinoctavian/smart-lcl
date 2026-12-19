# Smart LCL Design System — Material 3 + Flexport Latitude (v2.0.0)

Token files: [tokens.json](../../design-tokens/tokens.json) | [tokens.css](../../design-tokens/tokens.css) | [tokens.ts](../../mobile/src/theme/tokens.ts).
Related: [Personas & Interfaces](../domain/personas-and-interfaces.md) | [Sprint 8 UI/UX Overhaul](../sprints/sprint-8-ui-ux-overhaul.md).

---

## 1. Architecture: Two Systems, One Token Contract

Smart LCL pairs Google's **Material 3 Design Kit (Figma Community)** for visual ergonomics, responsive components, and accessible theming with **Flexport Latitude Design System** patterns for high-trust global freight & customs operations.

### Layer A — Material 3 Design Kit (Figma Community)
- **Token Hierarchy:** `reference` (tonal palette ramps) → `system` (semantic color roles, typography scale, shape, elevation, state layers) → component bindings.
- **Figma Workflow:**
  1. Duplicate the official **Material 3 Design Kit** from Figma Community.
  2. Run the **Material Theme Builder** plugin with Smart LCL Bright AYU seed colors:
     - Primary Seed: `#0D2B4E` (Deep Maritime Navy)
     - Secondary Seed: `#00D4FF` (AYU Cyan)
     - Tertiary / Alert Seed: `#FF6B6B` (Coral Exception)
  3. Map Figma Variables (`Light` and `Dark` modes) directly to `--md-sys-color-*` in [tokens.css](../../design-tokens/tokens.css).
- **Accessibility & Touch Targets:** Minimum `48dp` / `48px` interactive targets (`.m3-touch-target`), explicit M3 state-layer overlays (`hover: 8%`, `focus: 10%`, `pressed: 10%`), and WCAG AA contrast (`>= 4.5:1` for text).

### Layer B — Flexport Latitude Design System
- **Exception-First Triage:** Never bury urgent freight blockers under vanity metrics. Exceptions (`SIZE_MISMATCH_ALERT`, `HS_FLAGGED`, `MISSING_REQUIRED_DOC`, `DISPUTED`) pin to the top of queues using high-contrast `--lat-status-*` tokens.
- **Tabular Numerals (`.tabular-nums`):** Mandatory on every CBM, weight (`kg`), currency (`MYR`, `IDR`), HS Code, container fill `%`, and ETA timestamp so columns align vertically.
- **Domain Patterns:**
  - *Split-Pane Document Verification* (Customs Broker reviewing Invoice vs Packing List while correcting HS code).
  - *20GP Container Fill Gauge* (`low <60%` Amber, `optimal 60–90%` Cyan, `nearFull >=91%` Green).
  - *Multi-Milestone Transit Timeline* with live exception badges and Landed Cost waterfall (`Freight + Import Duty + SST`).

---

## 2. Role-Based Blending Matrix (5 Roles × 4 Form-Factors)

| Role | Device & Breakpoint | M3 : Latitude Blend | Table / Row Density | Required Components |
| :--- | :--- | :---: | :--- | :--- |
| **SME Exporter** | Mobile App (`compact`, `<600px`) | **70% M3 / 30% Latitude** | `spacious` (`56px`) | M3 NavigationBar, Stepper Quote Sheet, AYU Assistant Card, Latitude Status Chips |
| **Malaysian Importer** | No-Install Mobile Web (`compact`) | **70% M3 / 30% Latitude** | `spacious` (`56px`) | M3 TopAppBar, Latitude Transit Timeline, Landed Cost Card, Photo Receipt Button |
| **Warehouse Operator (CFS)** | Tablet (`expanded`, `840–1199px`) | **50% M3 / 50% Latitude** | `comfortable` (`48px`) | Two-pane Queue + Scan/Measure Panel, Mismatch Banner (`+0.2 CBM`), 20GP Fill Gauge |
| **Customs Broker (PPJK)** | Desktop Web (`large`, `>=1200px`) | **35% M3 / 65% Latitude** | `compact` (`36px`) | M3 NavigationRail, Dense Case Queue Table, Split-Pane Doc Pack + HS Editor, Immutable Audit Log |
| **Platform Admin** | Desktop Web (`large`, `>=1200px`) | **35% M3 / 65% Latitude** | `compact` (`36px`) | KPI Summary Strip, Route Utilisation Alerts, Pricing Matrix, Masked Dispute Drawer |

---

## 3. Migration Mapping from Bright AYU Prototype v1

When migrating [prototype-bright-ayu-v1.html](../../raw/prototype-bright-ayu-v1.html) to M3 + Latitude tokens:

| Legacy Bright AYU CSS Var | New Semantic Token (`tokens.css`) | Notes |
| :--- | :--- | :--- |
| `--navy` (`#0D2B4E`) | `--md-sys-color-primary` / `--md-sys-color-on-surface` | Primary actions & primary headings |
| `--cyan` (`#00D4FF`) / `--cyanBg` | `--md-sys-color-secondary` / `--md-sys-color-secondary-container` | AYU accents & active transit chips (`#005C73` text for AA contrast) |
| `--coral` (`#FF6B6B`) / `--coralBg` | `--md-sys-color-error` / `--md-sys-color-error-container` | Mismatch alerts, missing certs, flagged HS codes |
| `--bg` (`#FFFFFF`) / `--bg2` (`#F7F9FC`) | `--md-sys-color-surface` / `--md-sys-color-surface-container-low` | Supports automatic Light/Dark mode switching |
| `--slate` (`#6B7C93`) / `--border` (`#E8EDF5`) | `--md-sys-color-on-surface-variant` / `--md-sys-color-outline-variant` | Subtle borders & secondary metadata |

---

## 4. Design System v2 Additions ("Maritime Fintech Precision")

- **WCAG AA Contrast Fixes (Light Mode):** `secondary` refined to `#00708C` (5.68:1), `onSurfaceVariant` to `#52647A` (6.06:1), `tertiary`/`error` to `#B4232C` (6.53:1), and `mismatchAlert`/`disputed` foreground to `#A81D27` (6.34:1).
- **Dark-Mode Status Tokens (`latitude.statusDark`):** Eliminates blinding light-mode pastel badges on `#0B111A` / `#101826` / `#162133` dark surfaces (all pairs >= 9.0:1 AA), paired with high-chroma `latitude.statusDot` indicators.
- **Typography Pairing (Offline Metro Bundled):**
  - Display / Headlines / KPIs: `Plus Jakarta Sans` (600/700/800)
  - UI / Body / Dense Tables: `Inter` (400/500/600/700)
  - IDs (`SLC-YYYY-NNNN`), HS Codes, CBM, MYR/IDR, PEB/Seal Numbers: `JetBrains Mono` (500/600) + `tabular-nums`
- **Elevation, Glass & Gradients:** `system.elevation` (`level0`–`level3` + `brandGlow` via RN 0.88 `boxShadow`), `system.glass` (floating glass tab bar), and `system.gradients` (`maritimeHero`, `ayuSurface`, `alertStrip`).
- **4 Signature SVG Visual Anchors:**
  1. `MaritimeRouteMap` (Malacca/Johor Strait nautical chart with pulsing vessel beacon)
  2. `ContainerBayVisualizer` (interactive 20GP ISO load map + dual CBM/kg gauges)
  3. `LandedCostWaterfall` (buyer-only proportional stacked bar + itemized MYR ledger)
  4. `AyuAvatar` (illustrated Bright AYU SVG character) + `MiniBarChart`, `DonutGauge`, `Sparkline`

## 5. Figma MCP Integration Protocol

When working from a Figma URL or design file:
1. Load `.agents/skills/` + builtin `figma-design-to-code` **before** calling `get_design_context`.
2. Call `get_variable_defs` to reconcile Figma Variables with `design-tokens/tokens.json`.
3. Use `get_code_connect_map` / `add_code_connect_map` when mapping M3 Figma components to code components.
