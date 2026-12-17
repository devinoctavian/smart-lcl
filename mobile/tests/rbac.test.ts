import { describe, expect, it } from 'vitest';
import { SEED_SHIPMENTS } from '../src/data/seed';
import {
  assertCanEditFiledCustoms,
  listShipmentsForRole,
  projectShipmentForRole,
  RbacForbiddenError,
  RoleActor,
} from '../src/rbac/guards';

const rinaExporter: RoleActor = { id: 'exp-rina', role: 'EXPORTER' };
const cfsOperator: RoleActor = { id: 'cfs-batam-1', role: 'WAREHOUSE' };
const ppjkBroker: RoleActor = { id: 'ppjk-sari', role: 'BROKER' };
const klImporter: RoleActor = { id: 'imp-kl-boutique', role: 'IMPORTER' };
const platformAdmin: RoleActor = { id: 'admin-1', role: 'ADMIN' };

describe('5-Role RBAC Isolation Matrix', () => {
  const rinaShipment = SEED_SHIPMENTS.find((s) => s.id === 'SLC-2026-0412')!;
  const budiShipment = SEED_SHIPMENTS.find((s) => s.id === 'SLC-2026-0499')!;

  it('SME Exporter sees only own shipments and never container load plan or commission', () => {
    const ownList = listShipmentsForRole(SEED_SHIPMENTS, rinaExporter);
    expect(ownList.some((s) => s.id === 'SLC-2026-0412')).toBe(true);
    expect(ownList.some((s) => s.id === 'SLC-2026-0499')).toBe(false);

    expect(() => projectShipmentForRole(budiShipment, rinaExporter)).toThrow(RbacForbiddenError);

    const view = projectShipmentForRole(rinaShipment, rinaExporter) as Record<string, unknown>;
    expect(view.containerLoadPlan).toBeUndefined();
    expect(view.platformCommissionMYR).toBeUndefined();
    expect(view.exporterBankAccount).toBeUndefined();
  });

  it('Warehouse Operator sees physical measurements & load plan, never payments or bank details', () => {
    const view = projectShipmentForRole(rinaShipment, cfsOperator) as Record<string, unknown>;
    expect(view.declaredCbm).toBe(1.2);
    expect(view.containerLoadPlan).toBeDefined();
    expect(view.quoteTotalMYR).toBeUndefined();
    expect(view.platformCommissionMYR).toBeUndefined();
    expect(view.exporterBankAccount).toBeUndefined();
  });

  it('Customs Broker sees only assigned shipments and never payments or commission', () => {
    const assigned = listShipmentsForRole(SEED_SHIPMENTS, ppjkBroker);
    expect(assigned.every((s) => s.id !== 'SLC-2026-0499')).toBe(true);
    expect(() => projectShipmentForRole(budiShipment, ppjkBroker)).toThrow(RbacForbiddenError);

    const view = projectShipmentForRole(rinaShipment, ppjkBroker) as Record<string, unknown>;
    expect(view.hsCode).toBeDefined();
    expect(view.quoteTotalMYR).toBeUndefined();
    expect(view.platformCommissionMYR).toBeUndefined();
  });

  it('Malaysian Importer sees own shipment landed cost without exporter margin or load plan', () => {
    const view = projectShipmentForRole(rinaShipment, klImporter) as Record<string, unknown>;
    expect(view.landedCost).toBeDefined();
    expect(view.exporterMarginMYR).toBeUndefined();
    expect(view.containerLoadPlan).toBeUndefined();
    expect(() => projectShipmentForRole(budiShipment, klImporter)).toThrow(RbacForbiddenError);
  });

  it('Platform Admin has read-only customs and masked cargo unless a dispute is opened', () => {
    expect(() => assertCanEditFiledCustoms(platformAdmin)).toThrow(RbacForbiddenError);

    const maskedView = projectShipmentForRole(rinaShipment, platformAdmin) as Record<string, unknown>;
    expect(maskedView.commodity).toBe('*** MASKED ***');

    const disputedShipment = { ...rinaShipment, disputeStatus: 'OPEN' as const };
    const unmaskedView = projectShipmentForRole(disputedShipment, platformAdmin) as Record<string, unknown>;
    expect(unmaskedView.commodity).toBe(rinaShipment.commodity);
  });
});
