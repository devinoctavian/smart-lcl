import { assertCanEditFiledCustoms, RoleActor } from '../rbac/guards';
import { BrokerShipmentView, CustomsAuditEntry } from './types';

const HS_CODE_REGEX = /^\d{4}\.\d{2}(\.\d{2})?$/;

export function isValidHsCode(code: string): boolean {
  return HS_CODE_REGEX.test(code.trim());
}

/**
 * Checks whether a Customs Broker case is eligible for CEISA 4.0 / uCustoms submission.
 */
export function canSubmitCustomsFiling(caseView: BrokerShipmentView): {
  allowed: boolean;
  reason?: string;
} {
  if (caseView.state === 'CUSTOMS_CLEARED') {
    return { allowed: false, reason: 'Case is already cleared in CEISA 4.0.' };
  }
  if (caseView.hsFlagged || !isValidHsCode(caseView.hsCode)) {
    return {
      allowed: false,
      reason: `Correct flagged HS code (${caseView.hsCode}) before filing to CEISA 4.0.`,
    };
  }
  const missingDoc = caseView.documents.find((d) => d.status === 'Required');
  if (missingDoc) {
    return {
      allowed: false,
      reason: `Missing required document: ${missingDoc.name}.`,
    };
  }
  return { allowed: true };
}

/**
 * Applies a validated HS code correction and returns a frozen immutable audit log entry.
 */
export function correctHsCode(
  caseView: BrokerShipmentView,
  newHsCode: string,
  actor: RoleActor
): { updatedCase: BrokerShipmentView; auditEntry: CustomsAuditEntry } {
  assertCanEditFiledCustoms(actor);
  const normalized = newHsCode.trim();
  if (!isValidHsCode(normalized)) {
    throw new Error(`Invalid HS code "${newHsCode}". Expected format like 6208.21.`);
  }

  const auditEntry: CustomsAuditEntry = Object.freeze({
    id: `AUD-${caseView.id}-${Date.now()}`,
    shipmentId: caseView.id,
    actorId: actor.id,
    action: 'HS_CODE_CORRECTED',
    summary: `Updated HS code from ${caseView.hsCode} to ${normalized}`,
    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
  });

  return {
    updatedCase: {
      ...caseView,
      hsCode: normalized,
      hsFlagged: false,
      state: caseView.state === 'HS_FLAGGED' ? 'CUSTOMS_REVIEW' : caseView.state,
    },
    auditEntry,
  };
}

/**
 * Submits a validated case to CEISA 4.0 / uCustoms, returning CLEARED status and a frozen audit entry.
 */
export function submitToCeisa(
  caseView: BrokerShipmentView,
  actor: RoleActor
): { updatedCase: BrokerShipmentView; auditEntry: CustomsAuditEntry } {
  assertCanEditFiledCustoms(actor);
  const check = canSubmitCustomsFiling(caseView);
  if (!check.allowed) {
    throw new Error(check.reason ?? 'Case cannot be submitted to CEISA 4.0.');
  }

  const suffix = caseView.id.slice(-4);
  const pebNumber = `PEB-2026-${suffix}88`;

  const auditEntry: CustomsAuditEntry = Object.freeze({
    id: `AUD-${caseView.id}-${Date.now() + 1}`,
    shipmentId: caseView.id,
    actorId: actor.id,
    action: 'SUBMITTED_CEISA_4_0',
    summary: `Submitted ${caseView.id} (HS ${caseView.hsCode}) to CEISA 4.0 — CLEARED`,
    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
    pebNumber,
  });

  return {
    updatedCase: {
      ...caseView,
      state: 'CUSTOMS_CLEARED',
    },
    auditEntry,
  };
}
