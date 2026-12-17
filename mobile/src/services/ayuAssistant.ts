import { ExporterShipmentView } from '../domain/types';

export interface AyuReply {
  text: string;
  actionRoute?: '/shipments' | '/book' | '/documents';
  actionLabel?: string;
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
    };
  }

  if (lc.includes('missing') || lc.includes('doc') || lc.includes('paper') || lc.includes('cert')) {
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
      };
    }
    return {
      text: 'All required export documents across your active shipments are verified!',
      actionRoute: '/documents',
      actionLabel: 'Open Document Vault',
    };
  }

  if (lc.includes('quote') || lc.includes('price') || lc.includes('rate') || lc.includes('cbm')) {
    return {
      text: 'Batam → Pasir Gudang shared 20GP consolidations start at MYR 95.00/CBM (87% full). Tap Book to match your cargo.',
      actionRoute: '/book',
      actionLabel: 'Get Matched Quote',
    };
  }

  if (lc.includes('customs') || lc.includes('ceisa') || lc.includes('0315')) {
    const customsShip = visibleShipments.find((s) => s.state === 'CUSTOMS_REVIEW' || s.id === 'SLC-2026-0315');
    if (customsShip) {
      return {
        text: `${customsShip.id} is at ${customsShip.locationLabel} (${customsShip.etaLabel}). PEB is verified; awaiting uCustoms release.`,
        actionRoute: '/shipments',
        actionLabel: 'View Customs Status',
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
      };
    }
  }

  return {
    text: 'Hi Rina! I can track your shipments, flag missing export certificates, or match your cargo to a shared container. What would you like to check?',
  };
}
