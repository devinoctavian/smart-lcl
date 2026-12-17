# RBAC & Data Isolation Matrix (5 Roles)

Source of truth: [Sprint 2 PDF, Pages 4–6](../../raw/sprint-2-users-storyboards-interfaces.pdf).
Related: [Personas & Interfaces](personas-and-interfaces.md) | [Shipment Lifecycle](shipment-lifecycle.md).

> **Core Security Principle:** Each user sees **only** the screens and data required for their operational responsibility. Every violation of the `DENY` or `MASKED` rules below is a release-blocking defect.

## Access Matrix

| Resource / Action | SME Exporter | Warehouse Operator (CFS) | Customs Broker (PPJK) | Malaysian Importer | Platform Admin |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Own Shipments & Live ETA** | **ALLOW** (Read/Create) | **ALLOW** (Incoming queue only) | **ALLOW** (Assigned cases only) | **ALLOW** (Own shipment via link) | **ALLOW** (Aggregate + list) |
| **Other Exporters' Cargo / Shipments** | **DENY** | **ALLOW** (Within assigned CFS container) | **DENY** (Only assigned cases) | **DENY** | **MASKED** *(unmasked only if dispute opened)* |
| **Exporter Pricing, Margin & Quotes** | **ALLOW** (Own quotes only) | **DENY** | **DENY** | **DENY** | **ALLOW** (Rules & commission) |
| **Payments & Exporter Bank Details** | **ALLOW** (Own payments/payout) | **DENY** | **DENY** | **ALLOW** (Own duty/SST payment only) | **ALLOW** (Platform revenue & disputes) |
| **Container Load Plan (20GP Fill)** | **DENY** *(sees only matched fill % on quote)* | **ALLOW** (Read/Edit/Seal) | **DENY** | **DENY** | **ALLOW** (Aggregate route utilisation) |
| **Physical Measurement & Mismatch Flag** | **READ** (Notified if dispute/mismatch) | **ALLOW** (Scan, measure, flag) | **READ** (If affects filing) | **DENY** | **ALLOW** (Both sides in dispute view) |
| **Auto-Built Document Pack & HS Codes** | **ALLOW** (Upload/auto-fill own docs) | **DENY** | **ALLOW** (Review & correct HS code) | **READ** (Shared delivery/customs docs only) | **READ-ONLY** *(cannot edit filed customs docs)* |
| **CEISA 4.0 / uCustoms Submission** | **DENY** (Views status only) | **DENY** | **ALLOW** (Submit & log audit trail) | **DENY** | **READ-ONLY** (Audit trail preserved) |
| **User / Consolidator Approvals** | **DENY** | **DENY** | **DENY** | **DENY** | **ALLOW** |
| **Pricing & Commission Rules** | **DENY** | **DENY** | **DENY** | **DENY** | **ALLOW** |
| **Dispute Resolution** | **ALLOW** (Submit/view own side) | **ALLOW** (Submit measurement proof) | **READ** (If customs-related) | **DENY** | **ALLOW** (Reads both sides & resolves) |

---

## Mandatory RBAC Test Assertions (for `verify-and-interrogate` & TDD)
1. **Exporter Isolation:** Querying another exporter's shipment ID or container load plan returns `403 Forbidden` / masked empty state.
2. **Warehouse Blindness:** Warehouse Operator payload MUST NOT contain `quoteAmount`, `commissionRate`, `bankAccount`, or customs submission endpoints.
3. **Broker Assignment Scope:** Customs Broker payload MUST reject unassigned shipments and omit payment/commission fields.
4. **Importer Zero-Margin Leak:** Importer link view shows Landed Cost (`Freight + Duty + SST`) without exposing exporter unit margins, other buyers' cargo, or load plan geometry.
5. **Admin Customs Audit Immutability:** Admin `PATCH`/`PUT` on a filed CEISA 4.0 / uCustoms record MUST fail (`403` / `409`); cargo item details stay masked unless `dispute.status === 'OPEN'`.
