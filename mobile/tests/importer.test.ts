import { describe, expect, it } from 'vitest';
import { IMPORTER_SEED_SHIPMENTS } from '../src/data/importerSeed';
import {
  canConfirmImporterReceipt,
  confirmImporterReceipt,
  payImportDuties,
  resolveImporterLink,
} from '../src/domain/importer';
import {
  assertCanConfirmImporterReceipt,
  projectShipmentForRole,
  RbacForbiddenError,
  RoleActor,
} from '../src/rbac/guards';

const klImporter: RoleActor = { id: 'imp-kl-boutique', role: 'IMPORTER' };
const rinaExporter: RoleActor = { id: 'exp-rina', role: 'EXPORTER' };
const cfsOperator: RoleActor = { id: 'cfs-batam-1', role: 'WAREHOUSE' };
const sariBroker: RoleActor = { id: 'ppjk-sari', role: 'BROKER' };
const platformAdmin: RoleActor = { id: 'admin-1', role: 'ADMIN' };

describe('Malaysian Importer Link Resolution, Duty Payment, & Receipt Guard', () => {
  it('resolves valid tokenized shipment link and rejects invalid or tampered tokens (403)', () => {
    const view = resolveImporterLink('tok-kl-0412', IMPORTER_SEED_SHIPMENTS);
    expect(view.id).toBe('SLC-2026-0412');
    expect(view.landedCost.totalMYR).toBe(145.2);
    expect(view.documents.length).toBe(3);

    expect(() => resolveImporterLink('tok-invalid-999', IMPORTER_SEED_SHIPMENTS)).toThrow(
      RbacForbiddenError
    );
  });

  it('pays import duties + SST and emits verified duty receipt reference', () => {
    const view = resolveImporterLink('tok-kl-0412', IMPORTER_SEED_SHIPMENTS);
    expect(view.dutiesPaid).toBe(false);

    const { updatedView, dutyAmountMYR } = payImportDuties(view, klImporter);
    expect(dutyAmountMYR).toBe(31.2);
    expect(updatedView.dutiesPaid).toBe(true);
    expect(updatedView.dutyReceiptRef).toBe('DUTY-MY-0412');
  });

  it('blocks receipt confirmation until both duties are paid and photo is attached', () => {
    const initial = resolveImporterLink('tok-kl-0412', IMPORTER_SEED_SHIPMENTS);
    expect(canConfirmImporterReceipt(initial).allowed).toBe(false);

    const { updatedView: afterDuties } = payImportDuties(initial, klImporter);
    expect(canConfirmImporterReceipt(afterDuties).allowed).toBe(false);

    const withPhoto = { ...afterDuties, deliveryPhotoName: 'IMG_KL_BOUTIQUE_0412.jpg' };
    expect(canConfirmImporterReceipt(withPhoto).allowed).toBe(true);

    const delivered = confirmImporterReceipt(afterDuties, 'IMG_KL_BOUTIQUE_0412.jpg', klImporter);
    expect(delivered.state).toBe('DELIVERED_PAID_OUT');
    expect(delivered.payoutTriggered).toBe(true);
    expect(canConfirmImporterReceipt(delivered).allowed).toBe(false);
  });
});

describe('Malaysian Importer Strict RBAC Isolation', () => {
  it('omits exporter margin, rates, commission, bank account, load plan, and internal export docs', () => {
    const raw = IMPORTER_SEED_SHIPMENTS.find((s) => s.id === 'SLC-2026-0412')!;
    const view = projectShipmentForRole(raw, klImporter) as unknown as Record<string, unknown>;

    expect(view.landedCost).toBeDefined();
    expect(view.exporterMarginMYR).toBeUndefined();
    expect(view.platformCommissionMYR).toBeUndefined();
    expect(view.exporterBankAccount).toBeUndefined();
    expect(view.ratePerCbmMYR).toBeUndefined();
    expect(view.quoteTotalMYR).toBeUndefined();
    expect(view.containerLoadPlan).toBeUndefined();

    const docs = view.documents as Array<{ name: string; category: string }>;
    expect(docs.some((d) => d.category === 'export')).toBe(false);
    expect(docs.some((d) => d.name.includes('Internal Margin'))).toBe(false);
  });

  it('rejects other buyers shipments and non-IMPORTER receipt confirmations (403)', () => {
    const penangShipment = IMPORTER_SEED_SHIPMENTS.find((s) => s.id === 'SLC-2026-0499')!;
    expect(() => projectShipmentForRole(penangShipment, klImporter)).toThrow(RbacForbiddenError);

    expect(() => assertCanConfirmImporterReceipt(rinaExporter)).toThrow(RbacForbiddenError);
    expect(() => assertCanConfirmImporterReceipt(cfsOperator)).toThrow(RbacForbiddenError);
    expect(() => assertCanConfirmImporterReceipt(sariBroker)).toThrow(RbacForbiddenError);
    expect(() => assertCanConfirmImporterReceipt(platformAdmin)).toThrow(RbacForbiddenError);
    expect(() => assertCanConfirmImporterReceipt(klImporter)).not.toThrow();
  });
});
