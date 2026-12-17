---
name: tdd-implement
description: >-
  Implement vertical slices and bug fixes using Matt Pocock Red-Green-Refactor TDD combined with pstack verification-first guardrails (reproduce first, surgical diffs, empirical proof).
  Use when implementing any ticket in specs/ or fixing any defect.
---

# TDD Implementation + pstack Guardrails

Prevent the "illusion of completion" by pairing test-first development with strict empirical verification.

## Non-Negotiable Rules (`pstack` + Matt Pocock)

1. **Reproduce Before Fixing (Bug Fixes):**
   Never edit application code until you have executed a failing test or observed the broken behavior firsthand.
2. **Red-Green-Refactor Loop:**
   - **Red:** Write a failing test covering the ticket's happy path, edge cases (CBM math, mismatch threshold, HS flag), and 5-role RBAC negative cases (`403` / masked fields). Run and confirm it fails for the right reason.
   - **Green:** Write the minimal, surgical code change needed to pass the test. Use `design-tokens/tokens.css` for all UI styling.
   - **Refactor:** Extract shared helpers, keep functions shallow, preserve existing comments/docstrings, and re-run tests.
3. **Small, Surgical Diffs:**
   Do NOT refactor unrelated modules or introduce speculative abstractions outside the ticket scope.
4. **Prove It Works:**
   Run the full relevant test suite and `scripts/lint-workflow.ps1` **after your final edit** before moving to `verify-and-interrogate`.
