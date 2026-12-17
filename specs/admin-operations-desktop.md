# Feature Specification: Platform Admin Operations Desktop (Epic 5)

- **Feature Slug:** `admin-operations-desktop`
- **Target Branch:** `feat/admin-operations-desktop`
- **Release Scope:** Release 1 — Platform Admin (Desktop Web Dashboard)
- **Authoritative References:**
  - [Personas & Interfaces](../wiki/domain/personas-and-interfaces.md)
  - [RBAC Matrix](../wiki/domain/rbac-matrix.md)
  - [Shipment Lifecycle](../wiki/domain/shipment-lifecycle.md)
  - [Material 3 + Flexport Latitude Design System](../wiki/design/design-system.md)
  - [ADR-001 Canonical Domain Data](../wiki/decisions/adr-001-canonical-domain-data.md)
  - [ADR-002 Mobile-First Tech Stack](../wiki/decisions/adr-002-mobile-tech-stack.md)

## 1. Problem & User Goal
Platform admins currently manage consolidator approvals, pricing rules, and disputes across scattered email and chat threads, with no unified visibility into route utilisation and revenue.
This feature implements the **Operations overview** desktop interface matching `Ad P1–P4` and Sprint 2 Page 6:
1. **KPI Cards & Alerts:** `Utilisation 58%`, `Shipments 143`, `Revenue MYR 38,000`, and route alert (`Batam → Pasir Gudang 58% utilised · 2 consolidators to approve`).
2. **Approve Users / Consolidators:** Pending approval queue with `Approve` / `Reject` actions.
3. **Pricing & Commission Rules:** Interactive corridor rate (`MYR/CBM`) and commission (`%`) rule editor with strict domain bounds.
4. **Disputes Split-View + Masked Cargo Oversight:** Compares Exporter statement vs Warehouse CFS measurement proof (`+0.20 CBM`), unmasks cargo ONLY while `disputeStatus === 'OPEN'`, and re-masks once resolved.
5. **Export Reports:** Generates structured monthly utilisation, disputes, and revenue report summary.

## 2. Scope & Out-of-Scope Boundaries
- **In Scope:** `approveConsolidator`, `rejectConsolidator`, `updatePricingRule`, `resolveDispute`, `generateMonthlyReport`, `AdminShipmentView` RBAC projection + `assertCanManageAdminOperations`, and Desktop `1440×900` UI.
- **Explicitly Out of Scope:** Drivers, shipping line EDI (Release 2).

## 3. Domain Model & State Invariants
- `updatePricingRule`: enforces `ratePerCbmMYR >= 50` and `2 <= commissionPct <= 25`.
- `resolveDispute`: updates dispute `OPEN` → `RESOLVED` and re-masks shipment cargo details back to `*** MASKED ***`.

## 4. 5-Role RBAC Contract
| Role | Allowed Data & Actions | Strictly Denied / Masked |
| :--- | :--- | :--- |
| **Platform Admin** | Aggregate KPIs, consolidator approvals, pricing/commission rules, dispute resolution, monthly reports | Editing/submitting filed customs documents (`assertCanEditFiledCustoms` throws `403`, `customsReadOnly: true`); cargo details strictly masked (`*** MASKED ***`) unless `disputeStatus === 'OPEN'` |
| **Non-Admin Roles** | N/A | Cannot approve users, edit pricing rules, resolve disputes, or export admin reports (`assertCanManageAdminOperations` throws `403`) |

## 5. Design System Requirements (M3 + Flexport Latitude)
- **Form-Factor & Viewport:** Desktop Web (`1440x900`, `large` breakpoint).
- **M3 : Latitude Ratio & Density:** **35% Material 3 / 65% Flexport Latitude**, M3 `NavigationRail`, `compact` (`36px`) dense rows, `.tabular-nums`, Light & Dark mode.

## 6. Acceptance Criteria & Verification Plan
- [ ] `mobile/tests/admin.test.ts` Vitest TDD suite passing
- [ ] `npx tsc --noEmit` passes with 0 errors and `npm run export:web` succeeds
- [ ] Live Chrome QA at `1440x900` verifying all 5 roles unlocked in Role Switcher, approvals, pricing bounds, dispute re-masking, read-only customs, report export, and 0 console errors
- [ ] `scripts/lint-workflow.ps1` exits `0`
