# Smart LCL Release 1 — Vertical-Slice Delivery Roadmap

Authoritative references:
- [Personas & Interfaces](../wiki/domain/personas-and-interfaces.md)
- [RBAC Matrix](../wiki/domain/rbac-matrix.md)
- [Shipment Lifecycle](../wiki/domain/shipment-lifecycle.md)
- [Material 3 + Flexport Latitude Design System](../wiki/design/design-system.md)
- [ADR-001 Canonical Domain Data](../wiki/decisions/adr-001-canonical-domain-data.md)

> **Scope Boundary (Release 1):** Covers the **5 Release 1 roles × 4 form-factors** below. Drivers and direct shipping-line EDI remain deferred to Release 2 (`scope-office-hours`).

---

## Epic 1: SME Exporter Mobile App (`feat/exporter-mobile-m3`)
- **Primary Role & Viewport:** Indonesian SME Exporter · Mobile (`390x844`, `compact`)
- **Design Blend & Density:** **70% Material 3 / 30% Flexport Latitude** · `spacious` (`56px` touch rows, `>= 48px` targets)
- **Migration Note:** Migrate the 15 screens from [prototype-bright-ayu-v1.html](../raw/prototype-bright-ayu-v1.html) onto `design-tokens/tokens.css` and `ADR-001` canonical data (`SLC-YYYY-NNNN`, `MYR`).
- **M3 + Latitude Components:**
  - M3 `NavigationBar`, `TopAppBar`, 3-step `NewShipment` stepper sheet
  - AYU conversational assistant card + missing-certificate warning banner (`--lat-status-customs-pending-*`)
  - Live tracking card with `.tabular-nums` CBM, MYR/CBM rate, and ETA
- **Mandatory RBAC Test Assertions:**
  - Exporter A receives `403`/empty on Exporter B's shipment IDs
  - Container 20GP load plan and other exporters' cargo/prices are strictly excluded from payload
- **Browser QA:** `390x844` (plus responsive check at `1024x768`)

---

## Epic 2: Warehouse Operator CFS Tablet (`feat/warehouse-cfs-tablet`)
- **Primary Role & Viewport:** Warehouse Operator (CFS Batam) · Tablet (`1024x768`, `expanded`)
- **Design Blend & Density:** **50% Material 3 / 50% Flexport Latitude** · `comfortable` (`48px` rows, `>= 48px` targets)
- **M3 + Latitude Components:**
  - Two-pane tablet layout: `Incoming Today` queue + `Scan & Measure` label capture panel
  - High-contrast Latitude **Size Mismatch Banner** (`Declared 1.20 CBM` vs `Measured 1.40 CBM` = `+0.20 CBM`, `--lat-status-mismatch-*`) with `Flag mismatch` action
  - **20GP Load Plan** fill gauge (`--lat-fill-low`, `--lat-fill-optimal`, `--lat-fill-near-full`) + `Seal + mark loaded` CTA
- **Mandatory RBAC Test Assertions:**
  - Payload omits exporter payments, platform commission, and bank account details
  - Warehouse Operator cannot call or mutate customs filing endpoints (`CEISA 4.0` / `uCustoms`)
- **Browser QA:** `1024x768` landscape + portrait check

---

## Epic 3: Customs Broker PPJK Desktop (`feat/customs-broker-desktop`)
- **Primary Role & Viewport:** Customs Broker (PPJK) · Desktop Web (`1440x900`, `large`)
- **Design Blend & Density:** **35% Material 3 / 65% Flexport Latitude** · `compact` (`36px` dense rows)
- **M3 + Latitude Components:**
  - M3 `NavigationRail` (`Cases`, `Documents`, `Filing`, `Audit trail`)
  - Exception-first **Case Queue** pinning `HS_FLAGGED` (e.g., `6208 ???`) to the top
  - **Split-Pane Document Pack** (Commercial Invoice vs Packing List side-by-side) + inline HS Code correction
  - `Submit to CEISA 4.0 / uCustoms` action + immutable `CLEARED` audit log (`.tabular-nums`)
- **Mandatory RBAC Test Assertions:**
  - Broker sees only cases assigned to her (`403` on unassigned cases)
  - Payments and platform commission fields are absent from all broker APIs/views
- **Browser QA:** `1440x900`

---

## Epic 4: Malaysian Importer Mobile Web (`feat/importer-mobile-web`)
- **Primary Role & Viewport:** Malaysian Importer (Buyer) · No-Install Mobile Web (`390x844`, `compact`)
- **Design Blend & Density:** **70% Material 3 / 30% Latitude** · `spacious` (`56px` rows, `>= 48px` targets)
- **M3 + Latitude Components:**
  - Tokenized shareable link view requiring zero app install or account setup
  - Live vessel position + ETA banner
  - **Landed Cost Waterfall** (`Freight + Import Duty + Sales Tax / SST`, `.tabular-nums`) + shared docs + `Pay duties`
  - Photo upload + `Confirm receipt` triggering `DELIVERED_PAID_OUT`
- **Mandatory RBAC Test Assertions:**
  - Scoped strictly to the link's single shipment ID
  - Zero exposure of exporter pricing/margin, other buyers' shipments, or 20GP load plan
- **Browser QA:** `390x844` + `1440x900` (buyer opening link on phone or laptop)

---

## Epic 5: Platform Admin Operations Desktop (`feat/admin-operations-desktop`)
- **Primary Role & Viewport:** Platform Admin · Desktop Web (`1440x900`, `large`)
- **Design Blend & Density:** **35% Material 3 / 65% Latitude** · `compact` (`36px` dense rows)
- **M3 + Latitude Components:**
  - M3 `NavigationRail` (`Dashboard`, `Users`, `Pricing`, `Disputes`, `Reports`)
  - KPI strip (`Utilisation 58%`, `Shipments`, `Revenue MYR`) + exception alerts (`2 consolidators to approve`)
  - Consolidator approval queue + Pricing/Commission rule editor
  - **Disputes Split-View** (reads exporter + warehouse sides) + monthly PDF/CSV report export
- **Mandatory RBAC Test Assertions:**
  - Filed customs documents are strictly **read-only** (`403`/`409` on any Admin edit attempt)
  - Cargo item details remain **masked** unless a dispute is actively opened
- **Browser QA:** `1440x900`
