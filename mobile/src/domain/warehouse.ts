import { detectSizeMismatch, round2 } from './calculations';
import { WarehouseShipmentView } from './types';

export const DEFAULT_20GP_CAPACITY_CBM = 28.0;

export type ContainerFillTier = 'low' | 'optimal' | 'nearFull';

export function calculateContainerFillPct(
  loadedCbm: number,
  capacityCbm: number = DEFAULT_20GP_CAPACITY_CBM
): number {
  if (capacityCbm <= 0 || loadedCbm < 0) {
    throw new Error('Container capacity must be positive and loaded CBM non-negative.');
  }
  return Math.min(100, Math.round((loadedCbm / capacityCbm) * 100));
}

export function getContainerFillTier(fillPct: number): ContainerFillTier {
  if (fillPct < 60) return 'low';
  if (fillPct <= 90) return 'optimal';
  return 'nearFull';
}

/**
 * Records a physical CFS warehouse scan/measurement and flags size mismatch if delta > 0.05 CBM.
 */
export function recordWarehouseMeasurement(
  lot: WarehouseShipmentView,
  measuredCbm: number,
  measuredWeightKg: number
): { lot: WarehouseShipmentView; hasMismatch: boolean; deltaCbm: number } {
  if (measuredCbm <= 0 || measuredWeightKg <= 0) {
    throw new Error('Measured CBM and weight must be strictly positive.');
  }
  const normalizedCbm = round2(measuredCbm);
  const { hasMismatch, deltaCbm } = detectSizeMismatch(lot.declaredCbm, normalizedCbm);

  return {
    lot: {
      ...lot,
      measuredCbm: normalizedCbm,
      weightKg: Math.round(measuredWeightKg),
      state: hasMismatch ? 'SIZE_MISMATCH_ALERT' : 'INCOMING_CFS',
    },
    hasMismatch,
    deltaCbm,
  };
}

/**
 * Prevents sealing a 20GP container if it is empty or contains any unresolved size mismatch.
 */
export function canSealContainer(assignedLots: WarehouseShipmentView[]): {
  allowed: boolean;
  reason?: string;
} {
  if (assignedLots.length === 0) {
    return { allowed: false, reason: 'Assign at least one verified lot before sealing.' };
  }

  for (const lot of assignedLots) {
    if (lot.state === 'SIZE_MISMATCH_ALERT') {
      return {
        allowed: false,
        reason: `Resolve or hold mismatched lot ${lot.id} before sealing.`,
      };
    }
    if (lot.measuredCbm !== null) {
      const { hasMismatch } = detectSizeMismatch(lot.declaredCbm, lot.measuredCbm);
      if (hasMismatch) {
        return {
          allowed: false,
          reason: `Lot ${lot.id} has an unflagged measurement variance (>0.05 CBM).`,
        };
      }
    }
  }

  return { allowed: true };
}
