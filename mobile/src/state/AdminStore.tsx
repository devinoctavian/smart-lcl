import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  ADMIN_CONSOLIDATORS,
  ADMIN_DISPUTES,
  ADMIN_KPIS,
  ADMIN_PRICING_RULES,
  ADMIN_RAW_SHIPMENTS,
} from '../data/adminSeed';
import {
  approveConsolidator,
  generateMonthlyReport,
  rejectConsolidator,
  resolveDispute,
  updatePricingRule,
} from '../domain/admin';
import {
  AdminKpiSummary,
  AdminShipmentView,
  ConsolidatorApplicant,
  DisputeCase,
  MonthlyAdminReport,
  PricingRule,
  ShipmentRecord,
} from '../domain/types';
import { listShipmentsForRole, RoleActor } from '../rbac/guards';

const ADMIN_ACTOR: RoleActor = { id: 'admin-1', role: 'ADMIN' };

interface AdminContextValue {
  actor: RoleActor;
  kpis: AdminKpiSummary;
  consolidators: ConsolidatorApplicant[];
  pendingConsolidatorsCount: number;
  pricingRules: PricingRule[];
  disputes: DisputeCase[];
  selectedDispute: DisputeCase;
  selectDispute: (id: string) => void;
  shipments: AdminShipmentView[];
  lastReport: MonthlyAdminReport | null;
  approveApplicant: (id: string) => void;
  rejectApplicant: (id: string) => void;
  savePricingRule: (id: string, nextRateMYR: number, nextCommissionPct: number) => { ok: boolean; error?: string };
  resolveAdminDispute: (id: string, note: string) => { ok: boolean; error?: string };
  exportMonthlyReport: () => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [consolidators, setConsolidators] = useState<ConsolidatorApplicant[]>(ADMIN_CONSOLIDATORS);
  const [pricingRules, setPricingRules] = useState<PricingRule[]>(ADMIN_PRICING_RULES);
  const [disputes, setDisputes] = useState<DisputeCase[]>(ADMIN_DISPUTES);
  const [selectedDisputeId, setSelectedDisputeId] = useState<string>(ADMIN_DISPUTES[0].id);
  const [rawShipments, setRawShipments] = useState<ShipmentRecord[]>(ADMIN_RAW_SHIPMENTS);
  const [lastReport, setLastReport] = useState<MonthlyAdminReport | null>(null);

  const shipments = useMemo(
    () => listShipmentsForRole(rawShipments, { id: ADMIN_ACTOR.id, role: 'ADMIN' }),
    [rawShipments]
  );

  const pendingConsolidatorsCount = useMemo(
    () => consolidators.filter((c) => c.status === 'PENDING').length,
    [consolidators]
  );

  const selectedDispute = useMemo(
    () => disputes.find((d) => d.id === selectedDisputeId) ?? disputes[0],
    [disputes, selectedDisputeId]
  );

  const approveApplicant = (id: string) => {
    setConsolidators((prev) =>
      prev.map((c) => (c.id === id ? approveConsolidator(c, ADMIN_ACTOR) : c))
    );
  };

  const rejectApplicant = (id: string) => {
    setConsolidators((prev) =>
      prev.map((c) => (c.id === id ? rejectConsolidator(c, ADMIN_ACTOR) : c))
    );
  };

  const savePricingRule: AdminContextValue['savePricingRule'] = (
    id,
    nextRateMYR,
    nextCommissionPct
  ) => {
    const target = pricingRules.find((r) => r.id === id);
    if (!target) return { ok: false, error: 'Pricing rule not found.' };
    try {
      const updated = updatePricingRule(target, nextRateMYR, nextCommissionPct, ADMIN_ACTOR);
      setPricingRules((prev) => prev.map((r) => (r.id === id ? updated : r)));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Invalid pricing rule.' };
    }
  };

  const resolveAdminDispute: AdminContextValue['resolveAdminDispute'] = (id, note) => {
    const target = disputes.find((d) => d.id === id);
    if (!target) return { ok: false, error: 'Dispute not found.' };
    try {
      const resolved = resolveDispute(target, note, ADMIN_ACTOR);
      setDisputes((prev) => prev.map((d) => (d.id === id ? resolved : d)));
      // Re-mask shipment cargo automatically once dispute closes
      setRawShipments((prev) =>
        prev.map((s) =>
          s.id === resolved.shipmentId ? { ...s, disputeStatus: 'RESOLVED' } : s
        )
      );
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Failed to resolve dispute.' };
    }
  };

  const exportMonthlyReport = () => {
    setLastReport(
      generateMonthlyReport(ADMIN_KPIS, disputes, consolidators, ADMIN_ACTOR)
    );
  };

  return (
    <AdminContext.Provider
      value={{
        actor: ADMIN_ACTOR,
        kpis: ADMIN_KPIS,
        consolidators,
        pendingConsolidatorsCount,
        pricingRules,
        disputes,
        selectedDispute,
        selectDispute: setSelectedDisputeId,
        shipments,
        lastReport,
        approveApplicant,
        rejectApplicant,
        savePricingRule,
        resolveAdminDispute,
        exportMonthlyReport,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdminStore(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error('useAdminStore must be used inside AdminProvider');
  }
  return ctx;
}
