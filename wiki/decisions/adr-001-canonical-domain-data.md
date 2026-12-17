# ADR-001: Canonical Domain Data Conventions

- **Status:** Accepted
- **Date:** 2026-12-18
- **Triggered By:** [2026-12-18 Initial Lint Report](../lint/2026-12-18-initial-lint.md)

## Context
The Sprint 2 storyboard PDF and the Bright AYU HTML prototype diverged on shipment ID prefixes, currency labels (`RM` vs `MYR`), CBM rates, corridors, and persona names. Left unresolved, cross-role screens (e.g., Warehouse Tablet scanning an Exporter's shipment or Importer viewing Landed Cost) would show mismatched identifiers and pricing math.

## Decisions

1. **Canonical Shipment ID Format:**
   - Storage & API ID: `SLC-YYYY-NNNN` (e.g., `SLC-2026-0412`).
   - Compact UI badge: `SLC-0412` (replaces legacy `SHP-0412`).
2. **Canonical Currency & Units:**
   - Use ISO code `MYR` (instead of mixed `RM`/`MYR`) and `IDR` for Indonesian origin charges, formatted with tabular numerals (`.tabular-nums`).
   - Use `CBM` (2 decimal places, e.g., `1.20 CBM`) and `kg` (integer or 1 decimal place).
3. **Canonical Corridors:**
   - Support two primary Indonesia → Malaysia LCL corridors in seed fixtures:
     - **Corridor A (Johor Gateway):** Origin Consolidation `Batam CFS` → Destination `Pasir Gudang` (serving Java/Sumatra feeders like Solo).
     - **Corridor B (Central West Malaysia):** Origin Consolidation `Jakarta / Surabaya CFS` → Destination `Port Klang`.
4. **Canonical Pricing Separation:**
   - Separate **Consolidation Freight Rate** (`MYR/CBM`, e.g., `MYR 95.00/CBM` base or `MYR 157.60/CBM` door-to-port) from **Destination Landed Cost** (`Freight + Import Duty + SST`) so Exporter quotes and Importer duties reconcile mathematically.
5. **Canonical Personas:**
   - Preserve `Rina (Batik Solo, Central Java)` as the primary storyboard reference scenario (`1.20 CBM / 340 kg`) and allow `CV Batik Nusantara Indah` as an additional seeded SME account.

## Consequences
- All new specs in `specs/`, domain tests, and multi-role UI prototypes MUST use `SLC-YYYY-NNNN`, `MYR`, and consistent CBM arithmetic.
- Existing `raw/` files remain untouched per the immutability rule.
