# Shipment Lifecycle & State Machine

Compiled from [Sprint 2 PDF](../../raw/sprint-2-users-storyboards-interfaces.pdf) and [Prototype v1](../../raw/prototype-bright-ayu-v1.html).
Related: [Personas & Interfaces](personas-and-interfaces.md) | [RBAC Matrix](rbac-matrix.md) | [Glossary](glossary.md).

---

## Happy Path State Transitions

```text
[DRAFT_QUOTE]
   │  Exporter enters cargo (CBM, kg, route) + AYU matches shared container
   ▼
[BOOKED_PAID]
   │  Exporter selects forwarder, completes docs (Invoice, Packing List, COO/Form D) & pays
   ▼
[INCOMING_CFS]
   │  Warehouse Operator sees lot in Incoming Queue -> Scans & Measures carton
   │    ├── (If Measured != Declared) ──▶ [SIZE_MISMATCH_ALERT] ──▶ Dispute / Re-quote ──┐
   │    ▼ (Match or resolved)                                                           │
[LOADED_SEALED] ◀───────────────────────────────────────────────────────────────────────┘
   │  Warehouse Operator places cargo in 20GP Load Plan -> Seals & Marks Loaded
   ▼
[CUSTOMS_REVIEW]
   │  Customs Broker (PPJK) reviews auto-built Doc Pack
   │    ├── (If HS code flagged, e.g. 6208 ???) ──▶ [HS_FLAGGED] ──▶ Broker corrects HS ─┐
   │    ▼ (Valid)                                                                        │
[CUSTOMS_CLEARED] ◀──────────────────────────────────────────────────────────────────────┘
   │  Broker submits to CEISA 4.0 / uCustoms -> Status CLEARED + immutable audit log
   ▼
[IN_TRANSIT]
   │  Vessel/ferry transit (e.g. Batam -> Pasir Gudang / Port Klang); live GPS & ETA shared
   │  Malaysian Importer receives no-install web link
   ▼
[DUTY_PENDING] ──▶ (Importer reviews Landed Cost & pays Import Duty + SST) ──▶ [READY_FOR_DELIVERY]
   │  Goods arrive at destination; Importer uploads photo & confirms receipt
   ▼
[DELIVERED_PAID_OUT]
      Exporter receives "Delivered" confirmation and payout settlement
```

---

## Exception Branches (Flexport Latitude Triage Priorities)

| Exception State | Trigger Condition | Owner Role(s) | Required UI & Resolution |
| :--- | :--- | :--- | :--- |
| **`MISSING_REQUIRED_DOC`** | Required export doc missing (e.g., Certificate of Origin / Form D, Phytosanitary Cert) | SME Exporter + AYU | AYU flags missing document in checklist before booking/customs cutoff |
| **`SIZE_MISMATCH_ALERT`** | `abs(measuredCBM - declaredCBM) > tolerance` (e.g., `Declared 1.2` vs `Measured 1.4`, `+0.2 CBM`) | Warehouse Operator + Admin + Exporter | Tablet shows high-contrast mismatch alert; Operator clicks `Flag mismatch`; Admin reviews both sides in Disputes |
| **`HS_FLAGGED`** | Auto-built doc pack detects uncertain or mismatched HS code (e.g., `6208 ???`) | Customs Broker (PPJK) | Desktop dashboard pins flagged case to top of Case Queue; Broker confirms corrected HS code before CEISA 4.0 submit |
| **`DISPUTED`** | Exporter or Warehouse contests measurement/charge discrepancy | Platform Admin | Admin unmasks cargo details for that dispute, compares declared vs measured evidence, issues adjustment |
