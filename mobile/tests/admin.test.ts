import { describe, expect, it } from 'vitest';
import {
  ADMIN_CONSOLIDATORS,
  ADMIN_DISPUTES,
  ADMIN_KPIS,
  ADMIN_PRICING_RULES,
  ADMIN_RAW_SHIPMENTS,
} from '../src/data/adminSeed';
import {
  approveConsolidator,
  generateMonthlyReport,
  rejectConsolidator,
  resolveDispute,
  updatePricingRule,
} from '../src/domain/admin';
import {
  assertCanEditFiledCustoms,
  assertCanManageAdminOperations,
  projectShipmentForRole,
  RbacForbiddenError,
  RoleActor,
} from '../src/rbac/guards';

const platformAdmin: RoleActor = { id: 'admin-1', role: 'ADMIN' };
const rinaExporter: RoleActor = { id: 'exp-rina', role: 'EXPORTER' };
const cfsOperator: RoleActor = { id: 'cfs-batam-1', role: 'WAREHOUSE' };
const sariBroker: RoleActor = { id: 'ppjk-sari', role: 'BROKER' };
const klImporter: RoleActor = { id: 'imp-kl-boutique', role: 'IMPORTER' };

describe('Platform Admin Operations Domain', () => {
  it('approves or rejects pending consolidator applicants', () => {
    const pending = ADMIN_CONSOLIDATORS.find((c) => c.status === 'PENDING')!;
    const approved = approveConsolidator(pending, platformAdmin);
    expect(approved.status).toBe('APPROVED');

    const rejected = rejectConsolidator(pending, platformAdmin);
    expect(rejected.status).toBe('REJECTED');
  });

  it('updates pricing & commission rules within safe bounds and rejects invalid values', () => {
    const rule = ADMIN_PRICING_RULES[0];
    const updated = updatePricingRule(rule, 90, 12, platformAdmin);
    expect(updated.ratePerCbmMYR).toBe(90);
    expect(updated.commissionPct).toBe(12);

    expect(() => updatePricingRule(rule, 30, 10, platformAdmin)).toThrow();
    expect(() => updatePricingRule(rule, 95, 30, platformAdmin)).toThrow();
    expect(() => updatePricingRule(rule, 95, 1, platformAdmin)).toThrow();
  });

  it('resolves an open size-mismatch dispute and exports structured monthly report', () => {
    const openDispute = ADMIN_DISPUTES[0];
    const resolved = resolveDispute(
      openDispute,
      'Adjusted billing to 1.40 CBM based on Batam CFS scan proof.',
      platformAdmin
    );
    expect(resolved.status).toBe('RESOLVED');
    expect(resolved.resolutionNote).toContain('1.40 CBM');

    const report = generateMonthlyReport(
      ADMIN_KPIS,
      [resolved, ...ADMIN_DISPUTES.slice(1)],
      ADMIN_CONSOLIDATORS,
      platformAdmin
    );
    expect(report.utilisationPct).toBe(58);
    expect(report.shipmentsCount).toBe(143);
    expect(report.revenueMYR).toBe(38000);
    expect(report.openDisputes).toBe(2);
    expect(report.csvRows.length).toBeGreaterThanOrEqual(3);
  });
});

describe('Platform Admin Strict RBAC & Cargo Masking', () => {
  it('masks cargo details outside open disputes and unmasks only when disputeStatus is OPEN', () => {
    const nonDisputed = ADMIN_RAW_SHIPMENTS.find((s) => s.id === 'SLC-2026-0412')!;
    const maskedView = projectShipmentForRole(nonDisputed, {
      id: 'admin-1',
      role: 'ADMIN',
    });
    expect(maskedView.commodity).toBe('*** MASKED ***');
    expect(maskedView.declaredCbm).toBeNull();
    expect(maskedView.measuredCbm).toBeNull();
    expect(maskedView.customsReadOnly).toBe(true);

    const disputed = ADMIN_RAW_SHIPMENTS.find((s) => s.id === 'SLC-2026-0420')!;
    const unmaskedView = projectShipmentForRole(disputed, {
      id: 'admin-1',
      role: 'ADMIN',
    });
    expect(unmaskedView.commodity).toBe('Batik Cotton Cartons');
    expect(unmaskedView.declaredCbm).toBe(1.2);
    expect(unmaskedView.measuredCbm).toBe(1.4);
    expect(unmaskedView.customsReadOnly).toBe(true);
  });

  it('forbids Admin from editing filed customs and forbids non-Admins from admin operations (403)', () => {
    expect(() => assertCanEditFiledCustoms(platformAdmin)).toThrow(RbacForbiddenError);

    expect(() => assertCanManageAdminOperations(rinaExporter)).toThrow(RbacForbiddenError);
    expect(() => assertCanManageAdminOperations(cfsOperator)).toThrow(RbacForbiddenError);
    expect(() => assertCanManageAdminOperations(sariBroker)).toThrow(RbacForbiddenError);
    expect(() => assertCanManageAdminOperations(klImporter)).toThrow(RbacForbiddenError);
    expect(() => assertCanManageAdminOperations(platformAdmin)).not.toThrow();
  });
});
