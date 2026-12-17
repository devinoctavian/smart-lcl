# Material 3 + Flexport Latitude Review Checklist

Use alongside `.agents/skills/design-review/SKILL.md` and `wiki/design/design-system.md`.

## Universal Checks (All 5 Roles)
- [ ] Semantic M3 color roles used (`--md-sys-color-primary`, `surface-container-*`, `error`, etc.); no unmapped raw hex colors.
- [ ] M3 typography scale applied (`headline`, `title`, `body`, `label`); no arbitrary font sizes.
- [ ] `.tabular-nums` applied to all numeric columns: CBM, kg, MYR/IDR, HS Code, fill %, ETA.
- [ ] WCAG AA contrast (`>= 4.5:1` normal text, `>= 3:1` large text/UI icons); cyan badges use `#005C73` text on `#E5FBFF` container.
- [ ] M3 interaction states (`hover`, `focus-visible`, `active/pressed`, `disabled`) implemented cleanly.
- [ ] Flexport Latitude status tokens (`--lat-status-*`) used consistently for shipment/customs/dispute pills.

## Per-Role Ergonomic Checks
1. **SME Exporter (Mobile, 70% M3 / 30% Latitude):**
   - Touch targets `>= 48px` (`spacious` 56px list rows); single-column 3-step booking flow; AYU assistant non-blocking; no other exporters' cargo or container load plan visible.
2. **Malaysian Importer (Mobile Web, 70% M3 / 30% Latitude):**
   - Works via direct link with zero install/account wall; Landed Cost clearly separates `Freight + Import Duty + SST`; no exporter margin or load plan visible.
3. **Warehouse Operator (Tablet CFS, 50% M3 / 50% Latitude):**
   - `comfortable` 48px touch targets; camera scan & size mismatch (`Declared vs Measured`, e.g., `+0.2 CBM`) uses high-contrast `--lat-status-mismatch-*`; 20GP fill gauge uses `--lat-fill-*`; zero payment/bank details shown.
4. **Customs Broker (Desktop Web, 35% M3 / 65% Latitude):**
   - `compact` 36px table rows; flagged HS code cases pinned to top; side-by-side Invoice vs Packing List view; immutable CEISA 4.0 / uCustoms audit log visible; zero payment/commission fields.
5. **Platform Admin (Desktop Web, 35% M3 / 65% Latitude):**
   - `compact` 36px dense tables; route utilisation alerts + pending consolidator approvals surfaced at top; filed customs docs strictly read-only; cargo details masked outside open disputes.
