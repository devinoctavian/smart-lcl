---
name: design-review
description: >-
  Audit UI specs, Figma designs, or implemented screens against Smart LCL's Material 3 Design Kit and Flexport Latitude Design System.
  Use before implementing any UI ticket, when reviewing Figma MCP outputs, or when validating visual consistency and anti-"AI slop" quality.
---

# Design Review Gate (gstack `/plan-design-review` + M3 + Flexport Latitude)

Prevent generic "AI slop" UI and ensure every Smart LCL interface matches its role's ergonomics, Material 3 tokens, and Flexport Latitude logistics standards.

## Workflow Steps

1. **Identify Target Role & Form-Factor:**
   Check `wiki/design/design-system.md` for the role's required **M3 : Latitude Blend Ratio**, **Breakpoint**, and **Row Density**.
2. **Figma MCP Reconciliation (when Figma link is present):**
   - Load the `figma-design-to-code` skill first, then run `get_design_context` and `get_variable_defs`.
   - Verify Figma Variables map cleanly to `design-tokens/tokens.css` (`--md-sys-color-*`, `--lat-status-*`).
3. **Token & Anti-Slop Audit:**
   - Reject hardcoded arbitrary hex values where an M3 or Latitude token exists.
   - Verify `.tabular-nums` on all CBM, weight, MYR/IDR, HS Code, container fill %, and ETA fields.
   - Verify exception states (`SIZE_MISMATCH_ALERT`, `HS_FLAGGED`, `MISSING_REQUIRED_DOC`, `DISPUTED`) are pinned above routine items (Flexport Latitude Exception-First rule).
4. **Evaluate Role Checklist:**
   Read [m3-flexport-checklist.md](./references/m3-flexport-checklist.md) and score every applicable item.
5. **Output Verdict:**
   - **PASS:** All required tokens, touch targets, exception visibility, and RBAC masking checks pass.
   - **CHANGES REQUIRED:** List specific token, density, contrast, or layout defects to fix before `tdd-implement` / `ship-pr`.
