---
name: domain-modeling
description: >-
  Establish shared domain types, bounded invariants, and 5-role RBAC guards for Smart LCL (Matt Pocock domain-modeling pattern).
  Use when designing schemas, state transitions, CBM/Landed Cost formulas, or cross-role authorization checks.
---

# Domain Modeling (Smart LCL Bounded Contexts)

Keep domain terminology, invariants, and RBAC rules consistent across backend, frontend, and `wiki/domain/glossary.md`.

## Steps

1. **Map Bounded Contexts & Value Objects:**
   Enforce strict domain types and invariants:
   - `ShipmentId`: `SLC-YYYY-NNNN` (per `ADR-001`)
   - `VolumeCBM`: positive decimal (`> 0`), 2-decimal precision (`L * W * H` in meters)
   - `WeightKg`: positive decimal (`> 0`)
   - `HSCode`: validated 6–10 digit tariff classification; uncertain codes enter `HS_FLAGGED`
   - `MoneyMYR` / `MoneyIDR`: integer minor units or fixed-precision decimal, never raw floats for billing
   - `LandedCost`: `Freight + ImportDuty + SST` (non-negative components)
2. **Enforce State Machine Invariants:**
   Verify transitions follow `wiki/domain/shipment-lifecycle.md`:
   - Container cannot become `LOADED_SEALED` with an unresolved `SIZE_MISMATCH_ALERT` unless acknowledged/disputed.
   - Shipment cannot reach `CUSTOMS_CLEARED` while `HS_FLAGGED` or `MISSING_REQUIRED_DOC` is active.
3. **Enforce RBAC Projection Types:**
   Define separate DTO/view-model projections per role (`ExporterView`, `WarehouseView`, `BrokerView`, `ImporterView`, `AdminView`) so forbidden fields (`margin`, `commission`, `bankAccount`, `otherExporterCargo`) cannot leak by accident.
4. **Sync Glossary:**
   If a new domain term or state is introduced, update `wiki/domain/glossary.md` and `wiki/domain/shipment-lifecycle.md`.
