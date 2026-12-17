---
name: slice-to-tickets
description: >-
  Break a formal specification in specs/ into small, vertical tracer-bullet tickets sized for one context window and one feature branch (Matt Pocock /to-tickets).
  Use after grill-and-spec and domain-modeling are complete and before implementation.
---

# Slice to Vertical Tracer-Bullet Tickets

Avoid horizontal layers ("build entire DB first, entire UI later"). Slice end-to-end vertical value so every ticket is testable and shippable on its own feature branch.

## Steps

1. **Read the Approved Spec:**
   Inspect `specs/<feature>.md` and `wiki/design/design-system.md`.
2. **Define Vertical Slices:**
   Each ticket MUST:
   - Deliver one observable user capability for a single primary role (e.g., *"Warehouse Operator scans label and flags +0.2 CBM mismatch"*).
   - Fit comfortably inside one fresh agent context window and **one feature branch** (`feat/<ticket-slug>`).
   - Specify its exact RBAC negative tests (what MUST be hidden/rejected) and M3/Flexport Latitude tokens.
3. **Instantiate Tickets:**
   Write tickets under `specs/tickets/<feature>-<NN>-<slug>.md` using `specs/TEMPLATE-ticket.md`.
4. **Order by Risk:**
   Put state-machine invariants, RBAC boundaries, and highest-pain exceptions first.
