import { describe, expect, it } from 'vitest';
import { SEED_SHIPMENTS } from '../src/data/seed';
import { listShipmentsForRole } from '../src/rbac/guards';
import { getAyuReply } from '../src/services/ayuAssistant';

describe('AYU Assistant (Scoped to Exporter Shipments)', () => {
  const rinaShipments = listShipmentsForRole(SEED_SHIPMENTS, { id: 'exp-rina', role: 'EXPORTER' });

  it('answers live tracking questions for Rina own shipment', () => {
    const res = getAyuReply('Track SLC-2026-0412', rinaShipments);
    expect(res.text).toContain('SLC-2026-0412');
    expect(res.actionRoute).toBe('/shipments');
  });

  it('alerts on missing export documents (Form D)', () => {
    const res = getAyuReply('Which documents are missing?', rinaShipments);
    expect(res.text).toContain('Certificate of Origin');
    expect(res.actionRoute).toBe('/documents');
  });

  it('never leaks another exporter shipment details when queried directly', () => {
    const res = getAyuReply('Track SLC-2026-0499', rinaShipments);
    expect(res.text).not.toContain('CV Kopi Gayo');
    expect(res.text.toLowerCase()).toContain('cannot access');
  });
});
