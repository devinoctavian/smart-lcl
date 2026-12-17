---
name: grill-and-spec
description: >-
  Interrogate ambiguous requirements and author a formal Smart LCL specification before writing code (Matt Pocock /grill-me + /to-spec pattern).
  Use when starting a new feature, cross-role workflow, or Sprint requirement before slicing tickets or coding.
---

# Grill & Spec (Matt Pocock Pattern)

Eliminate silent assumptions before a single line of application code is written.

## Steps

1. **Load Existing Knowledge First:**
   Read `wiki/index.md`, `wiki/domain/rbac-matrix.md`, `wiki/domain/shipment-lifecycle.md`, and `wiki/decisions/adr-001-canonical-domain-data.md`.
2. **Relentless Decision-Tree Interrogation (`/grill-me`):**
   Walk every branch of the requirement with the user (or against `raw/` docs) until zero open ambiguities remain:
   - Which of the **5 roles** can read, mutate, or are explicitly forbidden from seeing each field?
   - What happens on exception paths (`SIZE_MISMATCH_ALERT`, `HS_FLAGGED`, `MISSING_REQUIRED_DOC`, `DISPUTED`)?
   - Which form-factor & M3/Flexport Latitude density tier applies (`compact`, `comfortable`, `spacious`)?
   - What canonical units/IDs apply (`SLC-YYYY-NNNN`, `MYR`/`IDR`, `CBM`, `kg`)?
3. **Write Formal Spec (`/to-spec`):**
   Create `specs/<feature>.md` using `specs/TEMPLATE-spec.md`.
   Lock all acceptance criteria, RBAC assertions, and out-of-scope boundaries.
4. **Verify:**
   Confirm every open question is resolved and all relative links inside `specs/<feature>.md` resolve cleanly.
