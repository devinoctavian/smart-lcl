import { describe, expect, it } from 'vitest';
import {
  calculateLandedCost,
  calculateQuoteMYR,
  calculateVolumeCBM,
  detectSizeMismatch,
  isValidShipmentId,
} from '../src/domain/calculations';
import { canTransition } from '../src/domain/stateMachine';

describe('Smart LCL Canonical Domain Calculations (ADR-001)', () => {
  it('validates canonical SLC-YYYY-NNNN shipment IDs', () => {
    expect(isValidShipmentId('SLC-2026-0412')).toBe(true);
    expect(isValidShipmentId('SLC-2025-0318')).toBe(true);
    expect(isValidShipmentId('SHP-0412')).toBe(false);
    expect(isValidShipmentId('SLC-26-12')).toBe(false);
  });

  it('calculates carton volume in CBM to 2 decimals and rejects non-positive inputs', () => {
    expect(calculateVolumeCBM(60, 50, 40, 10)).toBe(1.2);
    expect(calculateVolumeCBM(50, 50, 40, 1)).toBe(0.1);
    expect(() => calculateVolumeCBM(0, 50, 40, 1)).toThrow();
    expect(() => calculateVolumeCBM(50, 50, 40, 0)).toThrow();
  });

  it('calculates CBM freight quote in MYR with 2 decimal rounding', () => {
    expect(calculateQuoteMYR(1.2, 95)).toBe(114);
    expect(calculateQuoteMYR(3.2, 157.6)).toBe(504.32);
    expect(() => calculateQuoteMYR(-1, 95)).toThrow();
  });

  it('calculates destination landed cost (freight + duty + SST)', () => {
    const landed = calculateLandedCost({ freightMYR: 114, importDutyMYR: 28.5, sstMYR: 14.25 });
    expect(landed.totalMYR).toBe(156.75);
    expect(() => calculateLandedCost({ freightMYR: -10, importDutyMYR: 0, sstMYR: 0 })).toThrow();
  });

  it('flags CFS size mismatch when delta exceeds 0.05 CBM tolerance', () => {
    const mismatch = detectSizeMismatch(1.2, 1.4);
    expect(mismatch.hasMismatch).toBe(true);
    expect(mismatch.deltaCbm).toBe(0.2);

    const withinTolerance = detectSizeMismatch(1.2, 1.24);
    expect(withinTolerance.hasMismatch).toBe(false);
    expect(withinTolerance.deltaCbm).toBe(0.04);
  });
});

describe('Shipment Lifecycle State Machine', () => {
  it('allows valid forward transition when no blocking exceptions exist', () => {
    expect(
      canTransition('INCOMING_CFS', 'LOADED_SEALED', {
        hasUnresolvedMismatch: false,
        hasFlaggedHsCode: false,
        hasMissingRequiredDocs: false,
      })
    ).toBe(true);
  });

  it('blocks LOADED_SEALED when an unresolved size mismatch exists', () => {
    expect(
      canTransition('INCOMING_CFS', 'LOADED_SEALED', {
        hasUnresolvedMismatch: true,
        hasFlaggedHsCode: false,
        hasMissingRequiredDocs: false,
      })
    ).toBe(false);
  });

  it('blocks CUSTOMS_CLEARED when HS code is flagged or required docs are missing', () => {
    expect(
      canTransition('CUSTOMS_REVIEW', 'CUSTOMS_CLEARED', {
        hasUnresolvedMismatch: false,
        hasFlaggedHsCode: true,
        hasMissingRequiredDocs: false,
      })
    ).toBe(false);

    expect(
      canTransition('CUSTOMS_REVIEW', 'CUSTOMS_CLEARED', {
        hasUnresolvedMismatch: false,
        hasFlaggedHsCode: false,
        hasMissingRequiredDocs: true,
      })
    ).toBe(false);
  });
});
