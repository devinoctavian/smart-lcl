import { describe, expect, it } from 'vitest';
import { BROKER_SEED_CASES } from '../src/data/brokerSeed';
import {
  canSubmitCustomsFiling,
  correctHsCode,
  isValidHsCode,
  submitToCeisa,
} from '../src/domain/broker';
import {
  assertCanEditFiledCustoms,
  listShipmentsForRole,
  projectShipmentForRole,
  RbacForbiddenError,
  RoleActor,
} from '../src/rbac/guards';

const sariBroker: RoleActor = { id: 'ppjk-sari', role: 'BROKER' };
const platformAdmin: RoleActor = { id: 'admin-1', role: 'ADMIN' };
const rinaExporter: RoleActor = { id: 'exp-rina', role: 'EXPORTER' };
const cfsOperator: RoleActor = { id: 'cfs-batam-1', role: 'WAREHOUSE' };
const klImporter: RoleActor = { id: 'imp-kl-boutique', role: 'IMPORTER' };

describe('Customs Broker (PPJK) HS Code & CEISA 4.0 Domain', () => {
  it('validates canonical HS code formats and rejects flagged/incomplete codes', () => {
    expect(isValidHsCode('6208.21')).toBe(true);
    expect(isValidHsCode('6208.21.00')).toBe(true);
    expect(isValidHsCode('5208.32')).toBe(true);
    expect(isValidHsCode('6208 ???')).toBe(false);
    expect(isValidHsCode('12')).toBe(false);
    expect(isValidHsCode('')).toBe(false);
    expect(isValidHsCode('ABCD.12')).toBe(false);
  });

  it('blocks CEISA 4.0 submission when HS is flagged, docs missing, or already cleared', () => {
    const cases = listShipmentsForRole(BROKER_SEED_CASES, {
      id: 'ppjk-sari',
      role: 'BROKER',
    });

    const flaggedCase = cases.find((c) => c.id === 'SLC-2026-0412')!;
    expect(canSubmitCustomsFiling(flaggedCase).allowed).toBe(false);

    const missingDocCase = cases.find((c) => c.id === 'SLC-2026-0311')!;
    expect(canSubmitCustomsFiling(missingDocCase).allowed).toBe(false);

    const clearedCase = cases.find((c) => c.id === 'SLC-2026-0302')!;
    expect(canSubmitCustomsFiling(clearedCase).allowed).toBe(false);

    const readyCase = cases.find((c) => c.id === 'SLC-2026-0315')!;
    expect(canSubmitCustomsFiling(readyCase).allowed).toBe(true);
  });

  it('corrects HS code, clears flag, and emits an immutable HS_CODE_CORRECTED audit entry', () => {
    const flaggedCase = projectShipmentForRole(
      BROKER_SEED_CASES.find((c) => c.id === 'SLC-2026-0412')!,
      { id: 'ppjk-sari', role: 'BROKER' }
    );

    expect(() => correctHsCode(flaggedCase, '6208 ???', sariBroker)).toThrow();

    const { updatedCase, auditEntry } = correctHsCode(flaggedCase, '6208.21', sariBroker);
    expect(updatedCase.hsCode).toBe('6208.21');
    expect(updatedCase.hsFlagged).toBe(false);
    expect(updatedCase.state).toBe('CUSTOMS_REVIEW');
    expect(auditEntry.action).toBe('HS_CODE_CORRECTED');
    expect(auditEntry.summary).toContain('6208.21');
    expect(Object.isFrozen(auditEntry)).toBe(true);
  });

  it('submits valid case to CEISA 4.0, sets CUSTOMS_CLEARED, and logs PEB number', () => {
    const flaggedCase = projectShipmentForRole(
      BROKER_SEED_CASES.find((c) => c.id === 'SLC-2026-0412')!,
      { id: 'ppjk-sari', role: 'BROKER' }
    );

    expect(() => submitToCeisa(flaggedCase, sariBroker)).toThrow();

    const { updatedCase: corrected } = correctHsCode(flaggedCase, '6208.21', sariBroker);
    const { updatedCase: cleared, auditEntry } = submitToCeisa(corrected, sariBroker);

    expect(cleared.state).toBe('CUSTOMS_CLEARED');
    expect(auditEntry.action).toBe('SUBMITTED_CEISA_4_0');
    expect(auditEntry.pebNumber).toMatch(/^PEB-2026-/);
    expect(Object.isFrozen(auditEntry)).toBe(true);
  });
});

describe('Customs Broker (PPJK) Strict RBAC Isolation', () => {
  it('returns only cases assigned to ppjk-sari and throws 403 on unassigned SLC-2026-0499', () => {
    const assigned = listShipmentsForRole(BROKER_SEED_CASES, {
      id: 'ppjk-sari',
      role: 'BROKER',
    });
    expect(assigned.length).toBe(4);
    expect(assigned.some((c) => c.id === 'SLC-2026-0499')).toBe(false);

    const unassigned = BROKER_SEED_CASES.find((c) => c.id === 'SLC-2026-0499')!;
    expect(() => projectShipmentForRole(unassigned, sariBroker)).toThrow(RbacForbiddenError);
  });

  it('strips all payments, pricing, margin, commission, bank, and load-plan fields', () => {
    const view = projectShipmentForRole(
      BROKER_SEED_CASES.find((c) => c.id === 'SLC-2026-0412')!,
      sariBroker
    ) as Record<string, unknown>;

    expect(view.hsCode).toBe('6208 ???');
    expect(view.quoteTotalMYR).toBeUndefined();
    expect(view.ratePerCbmMYR).toBeUndefined();
    expect(view.exporterMarginMYR).toBeUndefined();
    expect(view.platformCommissionMYR).toBeUndefined();
    expect(view.exporterBankAccount).toBeUndefined();
    expect(view.landedCost).toBeUndefined();
    expect(view.containerLoadPlan).toBeUndefined();
  });

  it('forbids Admin, Exporter, Warehouse, and Importer from mutating customs filings', () => {
    expect(() => assertCanEditFiledCustoms(platformAdmin)).toThrow(RbacForbiddenError);
    expect(() => assertCanEditFiledCustoms(rinaExporter)).toThrow(RbacForbiddenError);
    expect(() => assertCanEditFiledCustoms(cfsOperator)).toThrow(RbacForbiddenError);
    expect(() => assertCanEditFiledCustoms(klImporter)).toThrow(RbacForbiddenError);
  });
});
