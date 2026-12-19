import { ExporterShipmentView } from '../domain/types';
import { calculateQuoteMYR } from '../domain/calculations';
import type { AyuRichCard } from '../state/ExporterStore';

export interface AyuReply {
  text: string;
  actionRoute?: '/shipments' | '/book' | '/documents';
  actionLabel?: string;
  card?: AyuRichCard;
}

/**
 * Generates an AYU assistant response strictly scoped to the caller's RBAC-projected shipments.
 */
export function getAyuReply(
  rawQuery: string,
  visibleShipments: ExporterShipmentView[]
): AyuReply {
  const query = rawQuery.trim();
  const lc = query.toLowerCase();

  // Check if user asks for a specific SLC-YYYY-NNNN ID not in their RBAC-filtered scope
  const idMatch = query.match(/SLC-\d{4}-\d{4}/i);
  if (idMatch) {
    const requestedId = idMatch[0].toUpperCase();
    const found = visibleShipments.find((s) => s.id === requestedId);
    if (!found) {
      return {
        text: `You cannot access shipment ${requestedId} because it does not belong to your exporter account.`,
      };
    }
    return {
      text: `${found.id} (${found.commodity}, ${found.declaredCbm.toFixed(2)} CBM) is currently ${found.state.replace(/_/g, ' ')} at ${found.locationLabel} (${found.etaLabel}).`,
      actionRoute: '/shipments',
      actionLabel: 'Open Live Tracking',
      card: {
        type: 'shipment_status',
        shipmentId: found.id,
        corridor: found.corridor,
        progressPct: found.progressPct,
        etaLabel: found.etaLabel,
        locationLabel: found.locationLabel,
        state: found.state,
      },
    };
  }

  if (lc.includes('hs') || lc.includes('batik') || lc.includes('tariff') || lc.includes('atiga')) {
    return {
      text: 'Cotton batik apparel typically classifies under HS 6208.21. Attach an ASEAN Form D Certificate of Origin to reduce Malaysia import duty from 15% MFN to 0% ATIGA.',
      actionRoute: '/book',
      actionLabel: 'Apply to New Quote',
      card: {
        type: 'hs_code',
        commodity: 'Cotton Batik Apparel',
        hsCode: '6208.21',
        mfnPct: 15,
        atigaPct: 0,
        note: 'Verified under ATIGA rules of origin with Form D.',
      },
    };
  }

  if (lc.includes('missing') || lc.includes('doc') || lc.includes('paper') || lc.includes('cert')) {
    const allDocs = visibleShipments.flatMap((s) => s.documents);
    const missing = visibleShipments.flatMap((s) =>
      s.documents
        .filter((d) => d.status === 'Required')
        .map((d) => `${d.name} (${s.id})`)
    );
    if (missing.length > 0) {
      return {
        text: `I auto-filled your Invoices and Packing Lists, but you still need to upload: ${missing.join(', ')}.`,
        actionRoute: '/documents',
        actionLabel: 'Upload Required Docs',
        card: {
          type: 'docs_checklist',
          docs: allDocs
            .filter((d) => d.status === 'Required')
            .slice(0, 4)
            .map((d) => ({
              id: d.id,
              name: d.name,
              shipmentId: d.shipmentId,
              status: d.status,
              dueDate: d.dueDate,
            })),
        },
      };
    }
    return {
      text: 'All required export documents across your active shipments are verified!',
      actionRoute: '/documents',
      actionLabel: 'Open Document Vault',
    };
  }

  if (lc.includes('quote') || lc.includes('price') || lc.includes('rate') || lc.includes('cbm')) {
    const cbmMatch = query.match(/(\d+(?:\.\d+)?)\s*cbm/i);
    const cbm = cbmMatch ? Math.max(0.2, parseFloat(cbmMatch[1])) : 1.2;
    const isJkt = lc.includes('jakarta') || lc.includes('klang');
    const rate = isJkt ? 157.6 : 95.0;
    const corridor = isJkt ? 'Jakarta → Port Klang' : 'Batam → Pasir Gudang';
    const cutOffDate = isJkt ? 'Dec 24' : 'Dec 22';
    const fillPct = isJkt ? 91 : 87;
    const totalMYR = calculateQuoteMYR(cbm, rate);
    return {
      text: `${corridor} shared 20GP consolidations are ${fillPct}% full at MYR ${rate.toFixed(2)}/CBM. For ${cbm.toFixed(2)} CBM, estimated freight is MYR ${totalMYR.toFixed(2)}.`,
      actionRoute: '/book',
      actionLabel: 'Get Matched Quote',
      card: {
        type: 'quote',
        corridor,
        cbm,
        ratePerCbmMYR: rate,
        totalMYR,
        cutOffDate,
        fillPct,
      },
    };
  }

  if (lc.includes('customs') || lc.includes('ceisa') || lc.includes('0315')) {
    const customsShip = visibleShipments.find(
      (s) => s.state === 'CUSTOMS_REVIEW' || s.id === 'SLC-2026-0315'
    );
    if (customsShip) {
      return {
        text: `${customsShip.id} is at ${customsShip.locationLabel} (${customsShip.etaLabel}). PEB is verified; awaiting uCustoms release.`,
        actionRoute: '/shipments',
        actionLabel: 'View Customs Status',
        card: {
          type: 'shipment_status',
          shipmentId: customsShip.id,
          corridor: customsShip.corridor,
          progressPct: customsShip.progressPct,
          etaLabel: customsShip.etaLabel,
          locationLabel: customsShip.locationLabel,
          state: customsShip.state,
        },
      };
    }
  }

  if (lc.includes('track') || lc.includes('status')) {
    const active = visibleShipments.find((s) => s.state === 'IN_TRANSIT') ?? visibleShipments[0];
    if (active) {
      return {
        text: `${active.id} (${active.corridor}) is ${active.etaLabel} — ${active.locationLabel}.`,
        actionRoute: '/shipments',
        actionLabel: 'View Live Map & Timeline',
        card: {
          type: 'shipment_status',
          shipmentId: active.id,
          corridor: active.corridor,
          progressPct: active.progressPct,
          etaLabel: active.etaLabel,
          locationLabel: active.locationLabel,
          state: active.state,
        },
      };
    }
  }

  return {
    text: 'Hi Rina! I can track your shipments, classify HS codes for ATIGA 0% duty, flag missing export certificates, or match your cargo to a shared container.',
  };
}
