import { describe, expect, it } from 'vitest';
import { WAREHOUSE_SEED_LOTS } from '../src/data/warehouseSeed';
import {
  calculateContainerFillPct,
  canSealContainer,
  DEFAULT_20GP_CAPACITY_CBM,
  getContainerFillTier,
  recordWarehouseMeasurement,
} from '../src/domain/warehouse';
import {
  assertCanEditFiledCustoms,
  assertCanModifyWarehouseLoadPlan,
  listShipmentsForRole,
  projectShipmentForRole,
  RbacForbiddenError,
  RoleActor,
} from '../src/rbac/guards';

const cfsOperator: RoleActor = { id: 'cfs-batam-1', role: 'WAREHOUSE' };
const rinaExporter: RoleActor = { id: 'exp-rina', role: 'EXPORTER' };

describe('Warehouse CFS 20GP Load Plan & Measurement Domain', () => {
  it('computes 20GP container fill percentage and Latitude fill tier', () => {
    expect(DEFAULT_20GP_CAPACITY_CBM).toBe(28);
    expect(calculateContainerFillPct(24.08, 28)).toBe(86);
    expect(getContainerFillTier(58)).toBe('low');
    expect(getContainerFillTier(86)).toBe('optimal');
    expect(getContainerFillTier(93)).toBe('nearFull');
  });

  it('flags +0.20 CBM size mismatch when declared 1.20 vs measured 1.40', () => {
    const lot = projectShipmentForRole(WAREHOUSE_SEED_LOTS[0], {
      id: 'cfs-batam-1',
      role: 'WAREHOUSE',
    });

    const flagged = recordWarehouseMeasurement(lot, 1.4, 352);
    expect(flagged.hasMismatch).toBe(true);
    expect(flagged.deltaCbm).toBe(0.2);
    expect(flagged.lot.state).toBe('SIZE_MISMATCH_ALERT');

    const matched = recordWarehouseMeasurement(lot, 1.23, 342);
    expect(matched.hasMismatch).toBe(false);
    expect(matched.deltaCbm).toBe(0.03);
    expect(matched.lot.state).toBe('INCOMING_CFS');
  });

  it('blocks sealing when 0 lots assigned or unresolved mismatch exists, allows when verified', () => {
    expect(canSealContainer([]).allowed).toBe(false);

    const projectedLots = listShipmentsForRole(WAREHOUSE_SEED_LOTS, {
      id: 'cfs-batam-1',
      role: 'WAREHOUSE',
    });

    const withMismatch = projectedLots.map((l) =>
      l.id === 'SLC-2026-0420' ? { ...l, state: 'SIZE_MISMATCH_ALERT' as const } : l
    );
    const blocked = canSealContainer(withMismatch);
    expect(blocked.allowed).toBe(false);
    expect(blocked.reason).toContain('SLC-2026-0420');

    const verifiedOnly = projectedLots
      .filter((l) => l.id !== 'SLC-2026-0420')
      .map((l) => ({ ...l, measuredCbm: l.declaredCbm, state: 'INCOMING_CFS' as const }));
    const ready = canSealContainer(verifiedOnly);
    expect(ready.allowed).toBe(true);
  });
});

describe('Warehouse Operator RBAC Isolation', () => {
  it('omits all payment, quote, margin, commission, bank, and customs doc fields', () => {
    const view = projectShipmentForRole(WAREHOUSE_SEED_LOTS[0], cfsOperator) as Record<
      string,
      unknown
    >;

    expect(view.id).toBe('SLC-2026-0420');
    expect(view.declaredCbm).toBe(1.2);
    expect(view.containerLoadPlan).toBeDefined();
    expect(view.quoteTotalMYR).toBeUndefined();
    expect(view.ratePerCbmMYR).toBeUndefined();
    expect(view.exporterMarginMYR).toBeUndefined();
    expect(view.platformCommissionMYR).toBeUndefined();
    expect(view.exporterBankAccount).toBeUndefined();
    expect(view.landedCost).toBeUndefined();
    expect(view.documents).toBeUndefined();
  });

  it('denies customs filing edits for Warehouse Operator and load plan edits for Exporter', () => {
    expect(() => assertCanEditFiledCustoms(cfsOperator)).toThrow(RbacForbiddenError);
    expect(() => assertCanModifyWarehouseLoadPlan(rinaExporter)).toThrow(RbacForbiddenError);
    expect(() => assertCanModifyWarehouseLoadPlan(cfsOperator)).not.toThrow();
  });
});
