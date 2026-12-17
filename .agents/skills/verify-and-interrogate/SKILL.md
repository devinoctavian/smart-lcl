---
name: verify-and-interrogate
description: >-
  Run an adversarial review pass (pstack /interrogate + Matt Pocock dual-axis code-review) checking RBAC isolation, edge cases, code standards, spec compliance, and M3/Latitude tokens.
  Use before opening or merging any pull request.
---

# Verify & Interrogate (pstack `/interrogate` + Dual-Axis Code Review)

Assume the implementation has a hidden bug or RBAC leak until proven otherwise.

## Audit Axes

### Axis 1: Adversarial Security & 5-Role RBAC Interrogation (`pstack`)
Check against `wiki/domain/rbac-matrix.md` and try to break isolation:
- Can an **SME Exporter** read another exporter's shipment, price, or 20GP load plan?
- Can a **Warehouse Operator** access payment totals, commission rates, bank details, or mutate customs filings?
- Can a **Customs Broker** access unassigned cases or payment/commission data?
- Can a **Malaysian Importer** infer exporter margins, other buyers' orders, or container load plans from the payload?
- Can a **Platform Admin** edit a filed CEISA 4.0 / uCustoms document or view unmasked cargo details outside an open dispute?

### Axis 2: Spec Compliance & Code Quality (Matt Pocock `/code-review`)
- Does the diff satisfy every acceptance criterion in `specs/<feature>.md`?
- Are `SLC-YYYY-NNNN`, `MYR`/`IDR`, and CBM/Landed Cost formulas consistent with `ADR-001`?
- Are Material 3 & Flexport Latitude tokens (`--md-sys-color-*`, `--lat-status-*`, `.tabular-nums`, `>=48px` touch targets) used consistently?
- Is there any duplicated logic, swallowed error, or skipped test assertion?

## Output
Produce a crisp list of **Blockers** (must fix before PR) vs **Verified Checks** with exact command output.
