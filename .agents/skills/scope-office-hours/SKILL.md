---
name: scope-office-hours
description: >-
  Challenge feature scope like a skeptical YC partner (gstack /office-hours) to protect Smart LCL Release 1 boundaries and focus on high-wedge SME export value.
  Use at the start of any new epic, sprint proposal, or feature request before writing specs.
---

# Scope Office Hours (gstack Pattern)

Do not blindly say "yes" to every feature idea. Protect Release 1 velocity and clarity.

## Interrogation Checklist

1. **Release 1 Role Fit:**
   Does this serve one of the 5 Release 1 roles (`SME Exporter`, `Warehouse Operator CFS`, `Customs Broker PPJK`, `Malaysian Importer`, `Platform Admin`) in `wiki/domain/personas-and-interfaces.md`?
2. **Boundary Protection:**
   Does it sneak in **Drivers** or **Shipping Line direct integrations**? If yes, reject or defer to Release 2 unless explicitly approved by the user.
3. **Wedge Value Check:**
   Does this directly reduce quote latency, paperwork/HS errors, container under-utilisation, or shipment invisibility for Indonesia → Malaysia LCL?
4. **Simplest Vertical Wedge:**
   What is the smallest shippable slice that proves user value without speculative infrastructure?

## Output
Emit a clear **IN SCOPE (Release 1)** or **DEFER (Release 2)** decision and sharp wedge summary before running `grill-and-spec`.
