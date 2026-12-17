import { LandedCostBreakdown } from './types';

const SHIPMENT_ID_REGEX = /^SLC-\d{4}-\d{4}$/;
const CBM_MISMATCH_TOLERANCE = 0.05;

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function isValidShipmentId(id: string): boolean {
  return SHIPMENT_ID_REGEX.test(id);
}

/**
 * Calculates total cargo volume in CBM from carton dimensions (cm) and quantity.
 */
export function calculateVolumeCBM(
  lengthCm: number,
  widthCm: number,
  heightCm: number,
  quantity: number
): number {
  if (lengthCm <= 0 || widthCm <= 0 || heightCm <= 0 || quantity <= 0) {
    throw new Error('Dimensions and quantity must be strictly positive numbers.');
  }
  const singleCartonCbm = (lengthCm * widthCm * heightCm) / 1_000_000;
  return round2(singleCartonCbm * quantity);
}

/**
 * Calculates LCL freight quote in MYR from CBM volume and corridor rate.
 */
export function calculateQuoteMYR(cbm: number, ratePerCbmMYR: number): number {
  if (cbm <= 0 || ratePerCbmMYR <= 0) {
    throw new Error('CBM and ratePerCbmMYR must be strictly positive.');
  }
  return round2(cbm * ratePerCbmMYR);
}

/**
 * Computes destination Landed Cost (Freight + Import Duty + Malaysian SST).
 */
export function calculateLandedCost(input: {
  freightMYR: number;
  importDutyMYR: number;
  sstMYR: number;
}): LandedCostBreakdown {
  if (input.freightMYR < 0 || input.importDutyMYR < 0 || input.sstMYR < 0) {
    throw new Error('Landed cost components cannot be negative.');
  }
  return {
    freightMYR: round2(input.freightMYR),
    importDutyMYR: round2(input.importDutyMYR),
    sstMYR: round2(input.sstMYR),
    totalMYR: round2(input.freightMYR + input.importDutyMYR + input.sstMYR),
  };
}

/**
 * Checks whether CFS warehouse measurement diverges from exporter-declared CBM beyond tolerance.
 */
export function detectSizeMismatch(
  declaredCbm: number,
  measuredCbm: number
): { hasMismatch: boolean; deltaCbm: number } {
  const deltaCbm = round2(measuredCbm - declaredCbm);
  return {
    hasMismatch: Math.abs(deltaCbm) > CBM_MISMATCH_TOLERANCE,
    deltaCbm,
  };
}
