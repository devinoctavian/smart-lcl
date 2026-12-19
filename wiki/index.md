# Smart LCL — Knowledge Base Index (`wiki/`)

> Compiled, persistent single source of truth for **Smart LCL Consolidation Platform** ("Ship Smart. Export Further."), maintained under the **Karpathy LLM Wiki** pattern.
> Original immutable sources live in [raw/README.md](../raw/README.md).

## Domain Knowledge (`wiki/domain/`)
- [Personas & Interfaces](domain/personas-and-interfaces.md) — 5 Release 1 user roles, storyboards, form-factors, and out-of-scope boundaries
- [RBAC & Data Isolation Matrix](domain/rbac-matrix.md) — Strict Allow / Deny / Masking rules across all 5 roles
- [Shipment Lifecycle State Machine](domain/shipment-lifecycle.md) — End-to-end flow from Quote to Delivered & Payout + exception branches
- [Domain Glossary](domain/glossary.md) — LCL, CBM, CFS, PPJK, PEB, HS Code, CEISA 4.0, uCustoms, Form D, SST, Landed Cost, 20GP, AYU

## Design System (`wiki/design/`)
- [Material 3 + Flexport Latitude Design System](design/design-system.md) — 5-role blending matrix, M3 Figma Kit setup, Latitude logistics patterns, and Bright AYU token migration
- Token files: [tokens.json](../design-tokens/tokens.json) | [tokens.css](../design-tokens/tokens.css)

## Sprint Summaries (`wiki/sprints/`)
- [Sprint 2 Summary & Prototype Inventory](sprints/sprint-2-summary.md) — Sprint 2 PDF deliverables and 15-screen Bright AYU prototype audit
- [Sprint 3 Summary: Epic 1 SME Exporter Mobile](sprints/sprint-3-exporter-mobile.md) — Expo React Native M3/Latitude implementation, 19 Vitest TDD checks, and QA status
- [Sprint 4 Summary: Epic 2 Warehouse CFS Tablet](sprints/sprint-4-warehouse-tablet.md) — 20GP load plan, mismatch guard, Warehouse RBAC, 24 Vitest checks, and Tablet QA evidence
- [Sprint 5 Summary: Epic 3 Customs Broker PPJK Desktop](sprints/sprint-5-customs-broker.md) — HS correction, CEISA 4.0 audit log, Broker RBAC, 31 Vitest checks, and Desktop QA evidence
- [Sprint 6 Summary: Epic 4 Malaysian Importer Mobile Web](sprints/sprint-6-importer-web.md) — No-install link, landed cost, duty payment, receipt photo, 36 Vitest checks, and Mobile Web QA evidence
- [Sprint 7 Summary: Epic 5 Platform Admin Operations Desktop](sprints/sprint-7-admin-desktop.md) — KPIs, approvals, pricing bounds, masked disputes, 41 Vitest checks, and Release 1 completion
- [Sprint 8 Summary: Premium UI/UX Overhaul (Design System v2)](sprints/sprint-8-ui-ux-overhaul.md) — Complete 5-role visual & flow overhaul across 7 PRs, WCAG AA dark/light tokens, custom SVG anchors, and 43 Vitest checks

## Lint & Drift Audits (`wiki/lint/`)
- [2026-12-18 Initial Lint Report](lint/2026-12-18-initial-lint.md) — Contradictions detected between Sprint 2 PDF and Bright AYU HTML prototype

## Architecture & Domain Decisions (`wiki/decisions/`)
- [ADR-001: Canonical Domain Data Conventions](decisions/adr-001-canonical-domain-data.md) — Standardizing Shipment IDs, currency, corridors, and persona alignment
- [ADR-002: Mobile-First Cross-Platform Tech Stack](decisions/adr-002-mobile-tech-stack.md) — React Native + Expo (TypeScript, Expo Router, React Native Web) + Vitest in `mobile/`

## Specs & Automation (`specs/`, `scripts/`)
- [Release 1 Vertical-Slice Roadmap](../specs/release-1-roadmap.md) — 5 role feature-branch epics (`Exporter`, `Warehouse CFS`, `Customs Broker`, `Importer`, `Admin`)
- [Epic 1 Spec: SME Exporter Mobile App](../specs/exporter-mobile-m3.md) — Expo React Native spec & vertical tickets for Primary User
- [Epic 2 Spec: Warehouse Operator CFS Tablet](../specs/warehouse-cfs-tablet.md) — CFS Batam receiving, scan-measure, 20GP load plan & RBAC spec
- [Epic 3 Spec: Customs Broker PPJK Desktop](../specs/customs-broker-desktop.md) — PPJK case queue, split-pane docs, HS correction, CEISA 4.0 & audit trail spec
- [Epic 4 Spec: Malaysian Importer Mobile Web](../specs/importer-mobile-web.md) — No-install link, landed cost waterfall, duty payment, receipt photo & RBAC spec
- [Epic 5 Spec: Platform Admin Operations Desktop](../specs/admin-operations-desktop.md) — KPIs, consolidator approvals, pricing rules, masked disputes & read-only customs spec
- [Workflow Linter Script](../scripts/lint-workflow.ps1) — Automated checks for `AGENTS.md`, `raw/`, tokens JSON, skill frontmatter, and Markdown link integrity
