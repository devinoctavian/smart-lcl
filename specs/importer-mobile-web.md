# Feature Specification: Malaysian Importer Mobile Web (Epic 4)

- **Feature Slug:** `importer-mobile-web`
- **Target Branch:** `feat/importer-mobile-web`
- **Release Scope:** Release 1 — Malaysian Importer (Buyer · No-Install Mobile Web Link)
- **Authoritative References:**
  - [Personas & Interfaces](../wiki/domain/personas-and-interfaces.md)
  - [RBAC Matrix](../wiki/domain/rbac-matrix.md)
  - [Shipment Lifecycle](../wiki/domain/shipment-lifecycle.md)
  - [Material 3 + Flexport Latitude Design System](../wiki/design/design-system.md)
  - [ADR-001 Canonical Domain Data](../wiki/decisions/adr-001-canonical-domain-data.md)
  - [ADR-002 Mobile-First Tech Stack](../wiki/decisions/adr-002-mobile-tech-stack.md)

## 1. Problem & User Goal
Malaysian importers (buyers) touch Smart LCL only occasionally and currently lack shipment visibility, face surprise destination charges, and have no proof customs papers are in order.
This feature implements the **Your shipment SLC-2026-0412** no-install Mobile Web interface matching `Im P1–P4` and Sprint 2 Page 5:
1. **Live Position & ETA:** Direct tokenized link view showing vessel status, route progress (`Batam → Pasir Gudang`), and `ETA 2 days — Pasir Gudang`.
2. **Landed Cost + Shared Docs:** Transparent waterfall (`Freight + Import duty + Sales tax (SST)`) + `Docs (3)` shared clearance documents.
3. **Pay Duties:** Actionable duty payment (`Import duty + SST`) emitting a verified receipt reference (`DUTY-MY-0412`).
4. **Confirm Receipt with Photo:** Requires duties paid + photo attached before **`Confirm receipt`** triggers `DELIVERED_PAID_OUT` and exporter payout.

## 2. Scope & Out-of-Scope Boundaries
- **In Scope:** `resolveImporterLink`, `payImportDuties`, `canConfirmImporterReceipt`, `confirmImporterReceipt`, `ImporterShipmentView` RBAC projection + `assertCanConfirmImporterReceipt`, and responsive Mobile Web UI (`390×844` & `1440×900`).
- **Explicitly Out of Scope:** Drivers, shipping lines, Platform Admin Desktop (`Epic 5`).

## 3. Domain Model & State Invariants
- `resolveImporterLink(token, shipments)`: resolves valid link token (`tok-kl-0412`) to its single authorized shipment; throws `RbacForbiddenError (403)` for unknown/tampered tokens or other buyers' shipments (`SLC-2026-0499`).
- `canConfirmImporterReceipt(view)`: blocks confirmation unless BOTH `dutiesPaid === true` AND `deliveryPhotoName !== null`, and `state !== 'DELIVERED_PAID_OUT'`.

## 4. 5-Role RBAC Contract
| Role | Allowed Data & Actions | Strictly Denied / Masked |
| :--- | :--- | :--- |
| **Malaysian Importer** | Own shipment via link token, live ETA, landed cost (`Freight + Duty + SST`), shared clearance docs, pay duties, confirm receipt with photo | Exporter pricing/margin (`exporterMarginMYR`, `ratePerCbmMYR`, `quoteTotalMYR`), `platformCommissionMYR`, `exporterBankAccount`, other buyers' shipments (`SLC-2026-0499`), `containerLoadPlan`, internal `export` docs |
| **Non-Importer Roles** | N/A | Cannot confirm buyer receipt (`assertCanConfirmImporterReceipt` throws `403`) |

## 5. Design System Requirements (M3 + Flexport Latitude)
- **Form-Factor & Viewport:** Mobile Web (`390x844` primary, `1440x900` laptop centered).
- **M3 : Latitude Ratio & Density:** **70% Material 3 / 30% Flexport Latitude**, `spacious` (`56px`) rows, `>= 48px` touch targets, `.tabular-nums`, Light & Dark mode.

## 6. Acceptance Criteria & Verification Plan
- [ ] `mobile/tests/importer.test.ts` Vitest TDD suite passing
- [ ] `npx tsc --noEmit` passes with 0 errors and `npm run export:web` succeeds
- [ ] Live Chrome QA at `390x844` and `1440x900` with 0 console errors and 0 margin/load-plan leaks
- [ ] `scripts/lint-workflow.ps1` exits `0`
