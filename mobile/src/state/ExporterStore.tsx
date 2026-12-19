import React, { createContext, useContext, useMemo, useState } from 'react';
import { MATCHED_CONTAINERS, RINA_PROFILE, SEED_SHIPMENTS } from '../data/seed';
import { calculateQuoteMYR } from '../domain/calculations';
import {
  ContainerMatch,
  ExporterShipmentView,
  ShipmentDoc,
  ShipmentRecord,
} from '../domain/types';
import { listShipmentsForRole, RoleActor } from '../rbac/guards';
import { AyuReply, getAyuReply } from '../services/ayuAssistant';

export type AyuRichCard =
  | {
      type: 'quote';
      corridor: string;
      cbm: number;
      ratePerCbmMYR: number;
      totalMYR: number;
      cutOffDate: string;
      fillPct: number;
    }
  | {
      type: 'hs_code';
      commodity: string;
      hsCode: string;
      mfnPct: number;
      atigaPct: number;
      note: string;
    }
  | {
      type: 'docs_checklist';
      docs: { id: string; name: string; shipmentId: string; status: ShipmentDoc['status']; dueDate?: string }[];
    }
  | {
      type: 'shipment_status';
      shipmentId: string;
      corridor: string;
      progressPct: number;
      etaLabel: string;
      locationLabel: string;
      state: ExporterShipmentView['state'];
    };

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ayu';
  text: string;
  timestamp?: string;
  actionRoute?: '/shipments' | '/book' | '/documents';
  actionLabel?: string;
  card?: AyuRichCard;
}

export interface ExporterNotification {
  id: string;
  category: 'doc' | 'transit' | 'customs' | 'payout';
  title: string;
  body: string;
  shipmentId?: string;
  time: string;
  route: '/shipments' | '/documents' | '/book' | '/ayu';
  urgent?: boolean;
}

interface ExporterContextValue {
  actor: RoleActor;
  profile: typeof RINA_PROFILE;
  shipments: ExporterShipmentView[];
  allDocuments: ShipmentDoc[];
  missingDocs: ShipmentDoc[];
  containers: ContainerMatch[];
  chatMessages: ChatMessage[];
  notifications: ExporterNotification[];
  unreadNotificationsCount: number;
  markAllNotificationsRead: () => void;
  pendingAyuPrompt: string | null;
  setPendingAyuPrompt: (prompt: string | null) => void;
  uploadDocument: (docId: string) => void;
  bookShipment: (input: {
    commodity: string;
    cbm: number;
    weightKg: number;
    container: ContainerMatch;
    formDUploaded: boolean;
  }) => ExporterShipmentView;
  sendAyuMessage: (text: string) => void;
}

const ExporterContext = createContext<ExporterContextValue | null>(null);

const EXPORTER_ACTOR: RoleActor = { id: RINA_PROFILE.id, role: 'EXPORTER' };

function formatTimeNow(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function ExporterProvider({ children }: { children: React.ReactNode }) {
  const [records, setRecords] = useState<ShipmentRecord[]>(SEED_SHIPMENTS);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [pendingAyuPrompt, setPendingAyuPrompt] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init-1',
      sender: 'ayu',
      timestamp: '09:00',
      text: 'Hi Rina! Your 1.20 CBM batik shipment SLC-2026-0412 is in transit to Pasir Gudang. SLC-2026-0311 still needs a Certificate of Origin (Form D) to lock in 0% ATIGA duty.',
      actionRoute: '/documents',
      actionLabel: 'Review Required Docs',
    },
  ]);

  const shipments = useMemo(
    () => listShipmentsForRole(records, EXPORTER_ACTOR) as ExporterShipmentView[],
    [records]
  );

  const allDocuments = useMemo(
    () => shipments.flatMap((s) => s.documents),
    [shipments]
  );

  const missingDocs = useMemo(
    () => allDocuments.filter((d) => d.status === 'Required'),
    [allDocuments]
  );

  const notifications = useMemo<ExporterNotification[]>(() => {
    const items: ExporterNotification[] = [];
    for (const d of missingDocs) {
      items.push({
        id: `notif-doc-${d.id}`,
        category: 'doc',
        title: `Action Needed · ${d.name}`,
        body: `${d.shipmentId} requires this document (${d.dueDate ?? 'before cut-off'}) for 0% ATIGA preferential duty.`,
        shipmentId: d.shipmentId,
        time: '12m ago',
        route: '/documents',
        urgent: true,
      });
    }
    const transit = shipments.find((s) => s.state === 'IN_TRANSIT');
    if (transit) {
      items.push({
        id: `notif-tr-${transit.id}`,
        category: 'transit',
        title: `Vessel Update · ${transit.id}`,
        body: `${transit.locationLabel} (${transit.progressPct}% route completed · ${transit.etaLabel}).`,
        shipmentId: transit.id,
        time: '1h ago',
        route: '/shipments',
      });
    }
    items.push({
      id: 'notif-spot-btm',
      category: 'customs',
      title: 'Batam → Pasir Gudang 87% Full',
      body: 'Shared 20GP closing Dec 22 at MYR 95.00/CBM. Lock space early to keep this week’s sailing.',
      time: '3h ago',
      route: '/book',
    });
    const delivered = shipments.find((s) => s.state === 'DELIVERED_PAID_OUT');
    if (delivered) {
      items.push({
        id: `notif-pay-${delivered.id}`,
        category: 'payout',
        title: `Delivered & Settled · ${delivered.id}`,
        body: `MYR ${delivered.quoteTotalMYR.toFixed(2)} shipment confirmed received by buyer.`,
        shipmentId: delivered.id,
        time: 'Yesterday',
        route: '/shipments',
      });
    }
    return items;
  }, [missingDocs, shipments]);

  const unreadNotificationsCount = notificationsRead ? 0 : notifications.length;

  const uploadDocument = (docId: string) => {
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.exporterId !== EXPORTER_ACTOR.id) return rec;
        return {
          ...rec,
          documents: rec.documents.map((doc) =>
            doc.id === docId ? { ...doc, status: 'Verified', dueDate: undefined } : doc
          ),
        };
      })
    );
  };

  const bookShipment: ExporterContextValue['bookShipment'] = ({
    commodity,
    cbm,
    weightKg,
    container,
    formDUploaded,
  }) => {
    const nextNum = 413 + records.length;
    const newId = `SLC-2026-0${nextNum}`;
    const quoteTotalMYR = calculateQuoteMYR(cbm, container.ratePerCbmMYR);

    const newRecord: ShipmentRecord = {
      id: newId,
      exporterId: RINA_PROFILE.id,
      exporterName: `${RINA_PROFILE.name} — ${RINA_PROFILE.businessName}`,
      exporterBankAccount: 'BCA-8820192831',
      importerId: 'imp-kl-boutique',
      assignedBrokerId: 'ppjk-sari',
      commodity: commodity.trim() || 'Batik Textiles',
      hsCode: '6208.21',
      hsFlagged: false,
      corridor: container.corridor,
      declaredCbm: cbm,
      measuredCbm: null,
      weightKg,
      ratePerCbmMYR: container.ratePerCbmMYR,
      quoteTotalMYR,
      exporterMarginMYR: 350,
      platformCommissionMYR: Number((quoteTotalMYR * 0.1).toFixed(2)),
      landedCost: {
        freightMYR: quoteTotalMYR,
        importDutyMYR: 0,
        sstMYR: Number((quoteTotalMYR * 0.1).toFixed(2)),
        totalMYR: Number((quoteTotalMYR * 1.1).toFixed(2)),
      },
      state: 'BOOKED_PAID',
      disputeStatus: 'NONE',
      etaLabel: `Cut-off ${container.cutOffDate}`,
      locationLabel: formDUploaded
        ? `Scheduled for ${container.corridor}`
        : 'Awaiting Certificate of Origin (Form D)',
      progressPct: 18,
      iot: { temp: '--', humidity: '--', shock: '--' },
      containerLoadPlan: {
        containerCode: container.id,
        fillPct: container.fillPct,
        bayAssignment: 'Pending CFS',
        sealed: false,
      },
      milestones: [
        { done: true, live: false, text: `Booked & paid MYR ${quoteTotalMYR.toFixed(2)}`, time: 'Just now' },
        { done: false, live: true, text: `Consolidation cut-off ${container.cutOffDate}`, time: container.transitDays },
      ],
      documents: [
        {
          id: `DOC-${newId}-1`,
          name: 'Commercial Invoice',
          shipmentId: newId,
          status: 'Verified',
          autoFilled: true,
          category: 'export',
        },
        {
          id: `DOC-${newId}-2`,
          name: 'Packing List',
          shipmentId: newId,
          status: 'Verified',
          autoFilled: true,
          category: 'export',
        },
        {
          id: `DOC-${newId}-3`,
          name: 'Certificate of Origin (Form D)',
          shipmentId: newId,
          status: formDUploaded ? 'Verified' : 'Required',
          autoFilled: false,
          category: 'cert',
          dueDate: formDUploaded ? undefined : `Due ${container.cutOffDate}`,
        },
      ],
    };

    setRecords((prev) => [newRecord, ...prev]);
    setNotificationsRead(false);
    return listShipmentsForRole([newRecord], EXPORTER_ACTOR)[0] as ExporterShipmentView;
  };

  const sendAyuMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply: AyuReply = getAyuReply(trimmed, shipments);
    const ts = formatTimeNow();
    setChatMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: trimmed, timestamp: ts },
      {
        id: `a-${Date.now() + 1}`,
        sender: 'ayu',
        text: reply.text,
        timestamp: ts,
        actionRoute: reply.actionRoute,
        actionLabel: reply.actionLabel,
        card: (reply as AyuReply & { card?: AyuRichCard }).card,
      },
    ]);
  };

  return (
    <ExporterContext.Provider
      value={{
        actor: EXPORTER_ACTOR,
        profile: RINA_PROFILE,
        shipments,
        allDocuments,
        missingDocs,
        containers: MATCHED_CONTAINERS,
        chatMessages,
        notifications,
        unreadNotificationsCount,
        markAllNotificationsRead: () => setNotificationsRead(true),
        pendingAyuPrompt,
        setPendingAyuPrompt,
        uploadDocument,
        bookShipment,
        sendAyuMessage,
      }}
    >
      {children}
    </ExporterContext.Provider>
  );
}

export function useExporterStore(): ExporterContextValue {
  const ctx = useContext(ExporterContext);
  if (!ctx) {
    throw new Error('useExporterStore must be used inside ExporterProvider');
  }
  return ctx;
}
