# LLM Wiki Initial Lint Report — 2026-12-18

Sources audited:
- [Sprint 2 PDF](../../raw/sprint-2-users-storyboards-interfaces.pdf)
- [Bright AYU Prototype v1](../../raw/prototype-bright-ayu-v1.html)

Resolution target: [ADR-001: Canonical Domain Data Conventions](../decisions/adr-001-canonical-domain-data.md).

---

## Findings & Contradictions

| # | Area | Sprint 2 PDF | Bright AYU HTML Prototype | Severity | Recommended Action |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **L1** | **Shipment ID Format** | `SHP-0412` | `SLC-2025-0318` / `SLC-0318` / `SLC-0315` / `SLC-0311` | Medium | Standardize on `SLC-YYYY-NNNN` (short display `SLC-NNNN`) per ADR-001. |
| **L2** | **Primary Exporter Persona** | `Rina`, batik workshop owner in `Solo, Central Java` | `Dika Fernandika`, `CV Batik Nusantara Indah`, `East Java` | Low | Keep `Rina` (Solo, Central Java) as canonical Sprint 2 demo persona or support multi-persona fixtures explicitly. |
| **L3** | **Corridors & Ports** | `Solo → Kuala Lumpur` via `Batam → Pasir Gudang` | `Surabaya/Jakarta/Bandung → Port Klang` (plus `Batam–Johor ferry` in tracking) | Medium | Support both canonical Malaysia corridors (`Batam → Pasir Gudang` and `Jakarta/Surabaya → Port Klang`) consistently across mock data. |
| **L4** | **Pricing per CBM** | `RM 95 / CBM` (sample) | Chat/Analytics: `MYR 51–70 / CBM`; Forwarder cards: `MYR 157.60–171.00 / CBM` | High | Unify currency symbol (`MYR`), separate **base freight rate** from **all-in landed quote**, and use realistic consistent math (`CBM × rate`). |
| **L5** | **Role Coverage** | 5 roles & 4 form-factors | 1 role only (SME Exporter mobile) | High | Schedule 4 vertical-slice epics for Warehouse Tablet, Customs Desktop, Importer Mobile Web, and Admin Desktop. |
| **L6** | **Sample Status Labels** | `In transit`, `CLEARED`, `Sealed / Loaded`, `Delivered` | `In Transit`, `Customs`, `Pending`, `Delivered` | Medium | Align all UI status pills to canonical state machine in [Shipment Lifecycle](../domain/shipment-lifecycle.md) and Latitude tokens. |
