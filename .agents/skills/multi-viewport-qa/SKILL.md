---
name: multi-viewport-qa
description: >-
  Run live browser QA across Smart LCL's Mobile, Tablet, and Desktop form-factors (gstack /qa pattern) to verify responsive M3 layouts, Latitude exceptions, and RBAC masking.
  Use on any UI-facing branch before opening or merging a pull request.
---

# Multi-Viewport Real-Browser QA (gstack `/qa` Pattern)

Verify the running UI in an actual browser across Smart LCL's target form-factors instead of assuming CSS works from reading code.

## Target Viewports

| Viewport | Size | Target Smart LCL Interfaces |
| :--- | :--- | :--- |
| **Mobile (Compact)** | `390x844` | SME Exporter Mobile App & Malaysian Importer No-Install Mobile Web |
| **Tablet (Expanded)** | `1024x768` | Warehouse Operator (CFS) Receiving + Load Plan |
| **Desktop (Large)** | `1440x900` | Customs Broker (PPJK) Filing + Platform Admin Operations |

## Verification Steps

1. Start/serve the app locally and open it via the `browser` subagent or Chrome DevTools MCP (`chrome-devtools` skill).
2. Test each target viewport:
   - Check zero horizontal overflow and readable M3 typography.
   - Verify `>= 48px` touch targets on Mobile & Tablet.
   - Trigger and inspect Flexport Latitude exception states (`+0.2 CBM` mismatch, `6208 ???` HS flag, missing Certificate of Origin, open dispute).
   - Verify `.tabular-nums` alignment in tables and financial breakdowns (`Freight + Duty + SST`).
   - Verify zero console errors or failed asset loads.
   - Verify RBAC isolation in UI (no leaked margin, bank details, or forbidden tabs).
3. Capture findings and paste empirical QA evidence into the PR description.
