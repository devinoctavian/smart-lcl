import { describe, expect, it } from 'vitest';
import { SEED_SHIPMENTS } from '../src/data/seed';
import { listShipmentsForRole } from '../src/rbac/guards';
import { getAyuReply } from '../src/services/ayuAssistant';

describe('AYU Assistant (Scoped to Exporter Shipments)', () => {
  const rinaShipments = listShipmentsForRole(SEED_SHIPMENTS, { id: 'exp-rina', role: 'EXPORTER' });

  it('answers live tracking questions for Rina own shipment with status card', () => {
    const res = getAyuReply('Track SLC-2026-0412', rinaShipments);
    expect(res.text).toContain('SLC-2026-0412');
    expect(res.actionRoute).toBe('/shipments');
    expect(res.card?.type).toBe('shipment_status');
  });

  it('alerts on missing export documents (Form D) with checklist card', () => {
    const res = getAyuReply('Which documents are missing?', rinaShipments);
    expect(res.text).toContain('Certificate of Origin');
    expect(res.actionRoute).toBe('/documents');
    expect(res.card?.type).toBe('docs_checklist');
  });

  it('returns structured quote and HS code cards for valid queries', () => {
    const quote = getAyuReply('Quote 1.2 CBM Batam to Pasir Gudang', rinaShipments);
    expect(quote.card?.type).toBe('quote');
    if (quote.card?.type === 'quote') {
      expect(quote.card.totalMYR).toBe(114);
    }

    const hs = getAyuReply('Check HS code for batik', rinaShipments);
    expect(hs.card?.type).toBe('hs_code');
    if (hs.card?.type === 'hs_code') {
      expect(hs.card.hsCode).toBe('6208.21');
      expect(hs.card.atigaPct).toBe(0);
    }
  });

  it('never leaks another exporter shipment details or cards when queried directly', () => {
    const res = getAyuReply('Track SLC-2026-0499', rinaShipments);
    expect(res.text).not.toContain('CV Kopi Gayo');
    expect(res.text.toLowerCase()).toContain('cannot access');
    expect(res.card).toBeUndefined();
  });
});
