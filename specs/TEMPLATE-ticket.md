# Ticket: `<NN> — <Imperative Title>`

- **Parent Spec:** ``specs/<feature>.md``
- **Branch:** `feat/<ticket-slug>`
- **Primary Role & Form-Factor:** `<Role>` (`Mobile` / `Tablet` / `Desktop` / `Mobile Web`)

## Vertical Slice Goal
<!-- One end-to-end observable capability deliverable in a single PR. -->

## Design Tokens & UX Requirements
- **M3 : Latitude Blend:** ...
- **Row Density:** `spacious` (`56px`) / `comfortable` (`48px`) / `compact` (`36px`)
- **Exception / Tabular Checks:** ...

## Tasks (TDD Red-Green-Refactor)
1. [ ] Write failing tests for domain logic & RBAC negative assertions (Red)
2. [ ] Implement minimal surgical solution using `design-tokens/tokens.css` (Green)
3. [ ] Refactor while keeping tests green (Refactor)

## Verification Evidence Required Before PR
- [ ] Test suite output captured after final edit
- [ ] Multi-viewport QA verified (if UI-facing)
- [ ] `scripts/lint-workflow.ps1` passes
