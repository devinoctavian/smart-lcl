import { ShipmentState } from './types';

export interface TransitionContext {
  hasUnresolvedMismatch: boolean;
  hasFlaggedHsCode: boolean;
  hasMissingRequiredDocs: boolean;
}

const ALLOWED_TRANSITIONS: Record<ShipmentState, ShipmentState[]> = {
  DRAFT_QUOTE: ['BOOKED_PAID'],
  BOOKED_PAID: ['INCOMING_CFS'],
  INCOMING_CFS: ['SIZE_MISMATCH_ALERT', 'LOADED_SEALED'],
  SIZE_MISMATCH_ALERT: ['LOADED_SEALED'],
  LOADED_SEALED: ['CUSTOMS_REVIEW'],
  CUSTOMS_REVIEW: ['HS_FLAGGED', 'CUSTOMS_CLEARED'],
  HS_FLAGGED: ['CUSTOMS_CLEARED'],
  CUSTOMS_CLEARED: ['IN_TRANSIT'],
  IN_TRANSIT: ['DUTY_PENDING', 'DELIVERED_PAID_OUT'],
  DUTY_PENDING: ['DELIVERED_PAID_OUT'],
  DELIVERED_PAID_OUT: [],
};

/**
 * Enforces Smart LCL shipment lifecycle invariants before allowing a state transition.
 */
export function canTransition(
  from: ShipmentState,
  to: ShipmentState,
  ctx: TransitionContext
): boolean {
  const nextStates = ALLOWED_TRANSITIONS[from] ?? [];
  if (!nextStates.includes(to)) {
    return false;
  }
  if (to === 'LOADED_SEALED' && ctx.hasUnresolvedMismatch) {
    return false;
  }
  if (to === 'CUSTOMS_CLEARED' && (ctx.hasFlaggedHsCode || ctx.hasMissingRequiredDocs)) {
    return false;
  }
  return true;
}
