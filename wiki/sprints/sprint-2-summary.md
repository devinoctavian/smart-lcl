# Sprint 2 Summary & Prototype Inventory

Sources: [Sprint 2 PDF](../../raw/sprint-2-users-storyboards-interfaces.pdf) | [Bright AYU Prototype v1](../../raw/prototype-bright-ayu-v1.html).
Related: [Personas & Interfaces](../domain/personas-and-interfaces.md) | [Initial Lint Report](../lint/2026-12-18-initial-lint.md).

---

## 1. Sprint 2 Design Deliverables (MCSE1073)
1. **User Identification Table:** Defined 5 Release 1 roles (Indonesian SME Exporter as primary user, Warehouse Operator, Customs Broker, Malaysian Importer, Platform Admin).
2. **Big-Picture Storyboard (`Big P1–P6`):** Mapped Rina's end-to-end journey from unanswered forwarder quote → AYU match → booking → document auto-fill pain point → GPS live tracking → delivery & payout.
3. **Close-Up Storyboards (`Op/Br/Im/Ad P1–P4`):** 4-panel workflows for CFS Warehouse Tablet, PPJK Customs Desktop, Malaysian Importer Mobile Web link, and Admin Operations Desktop.
4. **Interface Proposals & Lo-Fi Wireframes:** Mapped each role to its device form-factor and strict RBAC "Sees and does" vs "Cannot see or do" constraints.

---

## 2. Bright AYU HTML Prototype Inventory (`prototype-bright-ayu-v1.html`)

Currently implements **15 screens** inside a `340px` mobile shell for **1 of 5 roles (SME Exporter)**:

| # | Screen ID | Purpose | Key Features Implemented |
| :---: | :--- | :--- | :--- |
| 1 | `pg-splash` | Splash screen | LCL badge, AYU greeting, Get Started CTA |
| 2 | `pg-onboard` | 3-step onboarding | Value proposition slides + Skip |
| 3 | `pg-login` | Sign-in | Email/password toggle + demo login |
| 4 | `pg-register` | 3-step UMKM onboarding | Business type chips, province, doc upload simulation |
| 5 | `pg-home` | Exporter home | Greeting, quick actions, active shipment cards, market MYR/CBM ticker |
| 6 | `pg-shipments` | Shipment list | Filter tabs (`All`, `In Transit`, `Customs`, `Pending`, `Delivered`) + detail modal |
| 7 | `pg-newship` | 3-step booking wizard | Cargo CBM/pallet stepper, auto-filled doc checklist, forwarder & payment summary |
| 8 | `pg-aimatch` | AI Forwarder match | Ranked forwarders (`FWD-JKT-07`, `FWD-SBY-02`, `FWD-BDG-05`), container fill bar |
| 9 | `pg-tracking` | Live tracking | Route map visualization, progress bar, IoT chips (`temp`, `hum`, `shock`), timeline |
| 10 | `pg-documents` | Document vault | PEB, Certificate of Origin (Form D), Commercial Invoice, Phytosanitary, B/L, uCustoms |
| 11 | `pg-analytics` | Export analytics | Year picker (`2020–2026`), CBM/spend KPIs, monthly bar chart, commodity breakdown, AYU insight |
| 12 | `pg-notifications` | Alert center | Categorized alerts (shipment, AYU match, missing cert, CEISA 4.0 cleared, payment) |
| 13 | `pg-chat` | AYU AI chat | Quick prompts & simulated responses for tracking, customs, quotes, human handoff |
| 14 | `pg-profile` | Account & settings | Profile editor modal, password modal, language selector, app rating modal |
| 15 | `pg-success` | Booking confirmation | Confirmed shipment summary & navigation back to tracking/home |

### Gap Against Sprint 2 Scope
- **4 of 5 role interfaces are missing:** Warehouse Operator (Tablet), Customs Broker (Desktop), Malaysian Importer (Mobile Web link), and Platform Admin (Desktop).
- **Theme tokens:** Prototype uses custom inline CSS variables (`--navy`, `--cyan`, `--coral`) instead of standardized **Material 3** + **Flexport Latitude** tokens (addressed in the Design System branch).
- **Data inconsistencies:** Detailed in [2026-12-18 Initial Lint Report](../lint/2026-12-18-initial-lint.md).
