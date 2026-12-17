# Smart LCL — Knowledge Base Index (`wiki/`)

> Compiled, persistent single source of truth for **Smart LCL Consolidation Platform** ("Ship Smart. Export Further."), maintained under the **Karpathy LLM Wiki** pattern.
> Original immutable sources live in [raw/README.md](../raw/README.md).

## Domain Knowledge (`wiki/domain/`)
- [Personas & Interfaces](domain/personas-and-interfaces.md) — 5 Release 1 user roles, storyboards, form-factors, and out-of-scope boundaries
- [RBAC & Data Isolation Matrix](domain/rbac-matrix.md) — Strict Allow / Deny / Masking rules across all 5 roles
- [Shipment Lifecycle State Machine](domain/shipment-lifecycle.md) — End-to-end flow from Quote to Delivered & Payout + exception branches
- [Domain Glossary](domain/glossary.md) — LCL, CBM, CFS, PPJK, PEB, HS Code, CEISA 4.0, uCustoms, Form D, SST, Landed Cost, 20GP, AYU

## Design System (`wiki/design/`)
- *(Added in Design System branch)* Material 3 + Flexport Latitude design system documentation & token mapping

## Sprint Summaries (`wiki/sprints/`)
- [Sprint 2 Summary & Prototype Inventory](sprints/sprint-2-summary.md) — Sprint 2 PDF deliverables and 15-screen Bright AYU prototype audit

## Lint & Drift Audits (`wiki/lint/`)
- [2026-12-18 Initial Lint Report](lint/2026-12-18-initial-lint.md) — Contradictions detected between Sprint 2 PDF and Bright AYU HTML prototype

## Architecture & Domain Decisions (`wiki/decisions/`)
- [ADR-001: Canonical Domain Data Conventions](decisions/adr-001-canonical-domain-data.md) — Standardizing Shipment IDs, currency, corridors, and persona alignment
