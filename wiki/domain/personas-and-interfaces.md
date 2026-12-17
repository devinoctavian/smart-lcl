# Personas & Proposed Interfaces (Release 1)

Compiled from [Sprint 2 PDF](../../raw/sprint-2-users-storyboards-interfaces.pdf).
See also: [RBAC Matrix](rbac-matrix.md) | [Shipment Lifecycle](shipment-lifecycle.md) | [Glossary](glossary.md).

---

## Problem & Goal Statement
- **Problem:** Indonesian SME exporters shipping less than a full container (LCL) to Malaysia rely on scattered consolidators, slow chat-based quotes, paper documents, and manual customs filing—leading to unclear pricing, paperwork errors, half-empty shared containers, and zero cargo visibility.
- **Goal:** Give each of the **5 platform roles** one purpose-built interface so an SME can quote, document, pay for, and track an LCL shipment to Malaysia in a single flow with fewer errors and shorter lead time.
- **Release 1 Scope Boundary:** Only the 5 roles below are in Release 1. **Drivers** and **shipping lines** are explicitly **out of scope** for the first release.

---

## 1. Indonesian SME Exporter (Primary User)
- **Representative Persona:** Rina, batik workshop owner in Solo, Central Java (scenario: 1.2 CBM / 340 kg order to a KL boutique). *(Note: see [ADR-001](../decisions/adr-001-canonical-domain-data.md) regarding alignment with the HTML prototype persona).*
- **Interface:** Mobile App (Android + iOS) with **AYU** AI assistant at the top.
- **Why It Fits:** SME owners run operations from a phone away from a desk and already live in chat apps.
- **Big-Picture Storyboard (`Big P1–P6`):**
  1. `P1 (Annoyed)`: Forwarder hasn't replied to 1.2 CBM batik quote request for 2 days.
  2. `P2 (Hopeful)`: Opens Smart LCL, tells AYU cargo size (1.2 CBM / 340 kg) & route (Solo → Kuala Lumpur).
  3. `P3 (Focused)`: Matched to shared container (e.g., Batam → Pasir Gudang, 87% full, cut-off date, price/CBM); books & pays.
  4. `P4 (Worried — Pain Point)`: Unsure which export papers are needed; AYU auto-fills Invoice & Packing List and flags missing Certificate of Origin.
  5. `P5 (Relieved)`: Documents clear; follows live GPS map with ETA instead of chasing messages.
  6. `P6 (Happy)`: KL boutique confirms receipt; status becomes Delivered and payout arrives.
- **Main Functions:** `1` Quote form (cargo size → matched price), `2` Document checklist with auto-fill, `3` Book + pay per CBM, `4` Live tracking card, `5` Ask AYU for help.

## 2. Warehouse Operator (Consolidator CFS Staff)
- **Interface:** Tablet in the warehouse (e.g., CFS Batam).
- **Why It Fits:** Staff stand and move around; a tablet provides a large touch screen, camera for scanning labels, and screen space for the 20GP load plan.
- **Close-Up Storyboard (`Op P1–P4`):**
  1. `P1 (Focused)`: Opens shift queue (`Incoming today (5)`).
  2. `P2 (Alert)`: Scans carton label & measures cargo (`Declared 1.2 CBM / 340 kg` vs `Measured 1.4 CBM / 352 kg`); system flags mismatch (`+0.2 CBM`).
  3. `P3 (Focused)`: Opens 20GP load plan (`86% full`, room for one more lot).
  4. `P4 (Done)`: Seals container and marks loaded; live tracking starts for every exporter.
- **Main Functions:** `1` Incoming cargo queue, `2` Scan & measure cargo, `3` View/edit load plan, `4` Seal & mark container loaded, `5` Flag size mismatch.

## 3. Customs Broker (PPJK)
- **Interface:** Web dashboard (Desktop).
- **Why It Fits:** Customs filing requires long forms and side-by-side comparison of multiple documents using a large screen and keyboard.
- **Close-Up Storyboard (`Br P1–P4`):**
  1. `P1 (Busy)`: Opens case list; shipments waiting for filing are prioritized at top.
  2. `P2 (Focused)`: Reviews auto-built document pack (Invoice, Packing List) generated from exporter data.
  3. `P3 (Worried)`: Spots flagged HS code (`6208 ???`) and corrects it before filing.
  4. `P4 (Relieved)`: Submits to **CEISA 4.0** / **uCustoms**; status turns `CLEARED` with immutable audit trail saved.
- **Main Functions:** `1` Case queue, `2` Review auto-built doc pack, `3` Correct HS code & fields, `4` Submit to CEISA 4.0 / uCustoms, `5` View clearance status & audit trail.

## 4. Malaysian Importer (Buyer)
- **Interface:** Mobile Web Page (direct link, **no app install or account setup required**).
- **Why It Fits:** Buyers use the platform only occasionally; a shareable link works immediately on phone or laptop.
- **Close-Up Storyboard (`Im P1–P4`):**
  1. `P1 (Curious)`: Receives link via message (`SHP-0412 is on the vessel`).
  2. `P2 (Calm)`: Opens link to view live position and ETA.
  3. `P3 (Focused)`: Reviews landed cost breakdown (`Freight + Import Duty + Sales Tax / SST`) and pays duties.
  4. `P4 (Happy)`: Goods arrive; uploads photo of goods and confirms receipt.
- **Main Functions:** `1` Track position & ETA, `2` View landed cost & documents, `3` Pay duties, `4` Confirm receipt with photo.

## 5. Platform Admin
- **Interface:** Web dashboard (Desktop).
- **Why It Fits:** Operations management requires KPI charts, dense tables, and multi-rule settings in one view.
- **Close-Up Storyboard (`Ad P1–P4`):**
  1. `P1 (Alert)`: Opens dashboard; sees route utilisation alert (e.g., Batam 58%) and 2 consolidators awaiting approval.
  2. `P2 (Focused)`: Opens a size-mismatch dispute and reads both sides in one place.
  3. `P3 (Focused)`: Adjusts commission and pricing rules for quiet routes.
  4. `P4 (Satisfied)`: Exports monthly PDF report on utilisation, disputes, and revenue.
- **Main Functions:** `1` Operations dashboard & alerts, `2` Approve users/consolidators, `3` Set pricing & commission rules, `4` Handle disputes, `5` Export reports.
