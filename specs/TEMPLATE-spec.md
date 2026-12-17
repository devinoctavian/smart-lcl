# Feature Specification: `<Feature Title>`

- **Feature Slug:** `<feature-slug>`
- **Target Branch:** `feat/<feature-slug>`
- **Release Scope:** Release 1 (5 Roles × 4 Form-Factors)
- **Authoritative References:**
  - [Personas & Interfaces](../wiki/domain/personas-and-interfaces.md)
  - [RBAC Matrix](../wiki/domain/rbac-matrix.md)
  - [Shipment Lifecycle](../wiki/domain/shipment-lifecycle.md)
  - [Material 3 + Flexport Latitude Design System](../wiki/design/design-system.md)
  - [ADR-001 Canonical Domain Data](../wiki/decisions/adr-001-canonical-domain-data.md)

## 1. Problem & User Goal
<!-- Describe the exact user pain point and storyboard panel(s) this spec satisfies. -->

## 2. Scope & Out-of-Scope Boundaries
- **In Scope:** ...
- **Explicitly Out of Scope (Release 1):** Drivers, shipping line direct EDI, and any role not listed below.

## 3. Domain Model & State Invariants
- **Entities / Value Objects:** (`ShipmentId`, `VolumeCBM`, `HSCode`, `LandedCost`, etc.)
- **State Transitions:** ...
- **Exception Handling:** (`SIZE_MISMATCH_ALERT`, `HS_FLAGGED`, `MISSING_REQUIRED_DOC`, `DISPUTED`)

## 4. 5-Role RBAC Contract
| Role | Allowed Data & Actions | Strictly Denied / Masked |
| :--- | :--- | :--- |
| SME Exporter | | |
| Warehouse Operator (CFS) | | |
| Customs Broker (PPJK) | | |
| Malaysian Importer | | |
| Platform Admin | | |

## 5. Design System Requirements (M3 + Flexport Latitude)
- **Form-Factor & Viewport:** ...
- **M3 : Latitude Ratio & Density:** ...
- **Required Tokens:** `--md-sys-color-*`, `--lat-status-*`, `.tabular-nums`, `.m3-touch-target`

## 6. Acceptance Criteria & Verification Plan
- [ ] Unit / TDD tests covering happy path, calculations, and RBAC negative assertions
- [ ] Multi-viewport browser QA (`390x844`, `1024x768`, `1440x900`)
- [ ] `scripts/lint-workflow.ps1` passes
