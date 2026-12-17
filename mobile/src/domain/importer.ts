import { round2 } from './calculations';
import { ImporterShipmentView, ShipmentRecord } from './types';
import {
  assertCanConfirmImporterReceipt,
  projectShipmentForRole,
  RbacForbiddenError,
  RoleActor,
} from '../rbac/guards';

export const IMPORTER_LINK_TOKENS: Record<
  string,
  { shipmentId: string; importerId: string }
> = {
  'tok-kl-0412': { shipmentId: 'SLC-2026-0412', importerId: 'imp-kl-boutique' },
};

/**
 * Resolves a no-install buyer link token to its single authorized ImporterShipmentView.
 */
export function resolveImporterLink(
  token: string,
  shipments: ShipmentRecord[]
): ImporterShipmentView {
  const grant = IMPORTER_LINK_TOKENS[token];
  if (!grant) {
    throw new RbacForbiddenError('Invalid or expired shipment link token.');
  }
  const target = shipments.find((s) => s.id === grant.shipmentId);
  if (!target) {
    throw new RbacForbiddenError('Shipment referenced by link token was not found.');
  }
  return projectShipmentForRole(target, { id: grant.importerId, role: 'IMPORTER' });
}

/**
 * Pays destination Import Duty + SST for the buyer's shipment.
 */
export function payImportDuties(
  view: ImporterShipmentView,
  actor: RoleActor
): { updatedView: ImporterShipmentView; dutyAmountMYR: number } {
  assertCanConfirmImporterReceipt(actor);
  const dutyAmountMYR = round2(view.landedCost.importDutyMYR + view.landedCost.sstMYR);
  const receipt = `DUTY-MY-${view.id.slice(-4)}`;

  return {
    updatedView: {
      ...view,
      dutiesPaid: true,
      dutyReceiptRef: receipt,
    },
    dutyAmountMYR,
  };
}

/**
 * Ensures duties are paid and proof-of-delivery photo is attached before confirming receipt.
 */
export function canConfirmImporterReceipt(view: ImporterShipmentView): {
  allowed: boolean;
  reason?: string;
} {
  if (view.state === 'DELIVERED_PAID_OUT') {
    return { allowed: false, reason: 'Delivery receipt has already been confirmed.' };
  }
  if (!view.dutiesPaid) {
    return { allowed: false, reason: 'Pay Import Duty + SST before confirming receipt.' };
  }
  if (!view.deliveryPhotoName) {
    return { allowed: false, reason: 'Attach photo of delivered goods before confirming.' };
  }
  return { allowed: true };
}

/**
 * Confirms delivery receipt with photo evidence, triggering DELIVERED_PAID_OUT & exporter payout.
 */
export function confirmImporterReceipt(
  view: ImporterShipmentView,
  photoFileName: string,
  actor: RoleActor
): ImporterShipmentView {
  assertCanConfirmImporterReceipt(actor);
  const withPhoto: ImporterShipmentView = {
    ...view,
    deliveryPhotoName: photoFileName.trim() || null,
  };
  const check = canConfirmImporterReceipt(withPhoto);
  if (!check.allowed) {
    throw new Error(check.reason ?? 'Cannot confirm delivery receipt.');
  }

  return {
    ...withPhoto,
    state: 'DELIVERED_PAID_OUT',
    etaLabel: 'Delivered',
    locationLabel: 'KL Boutique Confirmed Receipt',
    progressPct: 100,
    payoutTriggered: true,
    milestones: [
      ...withPhoto.milestones,
      {
        done: true,
        live: false,
        text: `Receipt confirmed (${withPhoto.deliveryPhotoName}) — Exporter payout sent`,
        time: 'Just now',
      },
    ],
  };
}
