import { round2 } from './calculations';
import {
  AdminKpiSummary,
  ConsolidatorApplicant,
  DisputeCase,
  MonthlyAdminReport,
  PricingRule,
} from './types';
import { assertCanManageAdminOperations, RoleActor } from '../rbac/guards';

const MIN_RATE_MYR = 50;
const MIN_COMMISSION_PCT = 2;
const MAX_COMMISSION_PCT = 25;

export function approveConsolidator(
  applicant: ConsolidatorApplicant,
  actor: RoleActor
): ConsolidatorApplicant {
  assertCanManageAdminOperations(actor);
  return { ...applicant, status: 'APPROVED' };
}

export function rejectConsolidator(
  applicant: ConsolidatorApplicant,
  actor: RoleActor
): ConsolidatorApplicant {
  assertCanManageAdminOperations(actor);
  return { ...applicant, status: 'REJECTED' };
}

export function updatePricingRule(
  rule: PricingRule,
  nextRateMYR: number,
  nextCommissionPct: number,
  actor: RoleActor
): PricingRule {
  assertCanManageAdminOperations(actor);
  if (nextRateMYR < MIN_RATE_MYR) {
    throw new Error(`Freight rate must be at least MYR ${MIN_RATE_MYR}/CBM.`);
  }
  if (nextCommissionPct < MIN_COMMISSION_PCT || nextCommissionPct > MAX_COMMISSION_PCT) {
    throw new Error(
      `Commission must stay between ${MIN_COMMISSION_PCT}% and ${MAX_COMMISSION_PCT}%.`
    );
  }
  return {
    ...rule,
    ratePerCbmMYR: round2(nextRateMYR),
    commissionPct: round2(nextCommissionPct),
  };
}

export function resolveDispute(
  dispute: DisputeCase,
  resolutionNote: string,
  actor: RoleActor
): DisputeCase {
  assertCanManageAdminOperations(actor);
  const note = resolutionNote.trim();
  if (!note) {
    throw new Error('Resolution note is required to close a dispute.');
  }
  return {
    ...dispute,
    status: 'RESOLVED',
    resolutionNote: note,
  };
}

export function generateMonthlyReport(
  kpis: AdminKpiSummary,
  disputes: DisputeCase[],
  consolidators: ConsolidatorApplicant[],
  actor: RoleActor
): MonthlyAdminReport {
  assertCanManageAdminOperations(actor);
  const openDisputes = disputes.filter((d) => d.status === 'OPEN').length;
  const approvedConsolidators = consolidators.filter((c) => c.status === 'APPROVED').length;

  return {
    generatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    utilisationPct: kpis.utilisationPct,
    shipmentsCount: kpis.shipmentsCount,
    revenueMYR: kpis.revenueMYR,
    openDisputes,
    approvedConsolidators,
    csvRows: [
      'metric,value',
      `utilisation_pct,${kpis.utilisationPct}`,
      `shipments_count,${kpis.shipmentsCount}`,
      `revenue_myr,${kpis.revenueMYR}`,
      `open_disputes,${openDisputes}`,
      `approved_consolidators,${approvedConsolidators}`,
    ],
  };
}
