import React, { createContext, useContext, useMemo, useState } from 'react';
import { BROKER_SEED_CASES, INITIAL_BROKER_AUDIT_LOG } from '../data/brokerSeed';
import {
  canSubmitCustomsFiling,
  correctHsCode,
  submitToCeisa,
} from '../domain/broker';
import { BrokerShipmentView, CustomsAuditEntry } from '../domain/types';
import { listShipmentsForRole, RoleActor } from '../rbac/guards';

const BROKER_ACTOR: RoleActor = { id: 'ppjk-sari', role: 'BROKER' };

interface BrokerContextValue {
  actor: RoleActor;
  cases: BrokerShipmentView[];
  selectedCase: BrokerShipmentView;
  selectCase: (id: string) => void;
  auditLog: CustomsAuditEntry[];
  submissionCheck: { allowed: boolean; reason?: string };
  applyHsCorrection: (id: string, newHsCode: string) => { ok: boolean; error?: string };
  submitCaseToCeisa: (id: string) => { ok: boolean; pebNumber?: string; error?: string };
}

const BrokerContext = createContext<BrokerContextValue | null>(null);

export function BrokerProvider({ children }: { children: React.ReactNode }) {
  const [cases, setCases] = useState<BrokerShipmentView[]>(() =>
    listShipmentsForRole(BROKER_SEED_CASES, { id: BROKER_ACTOR.id, role: 'BROKER' })
  );
  const [selectedCaseId, setSelectedCaseId] = useState<string>(BROKER_SEED_CASES[0].id);
  const [auditLog, setAuditLog] = useState<CustomsAuditEntry[]>(INITIAL_BROKER_AUDIT_LOG);

  const selectedCase = useMemo(
    () => cases.find((c) => c.id === selectedCaseId) ?? cases[0],
    [cases, selectedCaseId]
  );

  const submissionCheck = useMemo(
    () => canSubmitCustomsFiling(selectedCase),
    [selectedCase]
  );

  const applyHsCorrection: BrokerContextValue['applyHsCorrection'] = (id, newHsCode) => {
    const target = cases.find((c) => c.id === id);
    if (!target) return { ok: false, error: 'Case not found in broker queue.' };
    try {
      const { updatedCase, auditEntry } = correctHsCode(target, newHsCode, BROKER_ACTOR);
      setCases((prev) => prev.map((c) => (c.id === id ? updatedCase : c)));
      setAuditLog((prev) => [auditEntry, ...prev]);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Invalid HS code.' };
    }
  };

  const submitCaseToCeisa: BrokerContextValue['submitCaseToCeisa'] = (id) => {
    const target = cases.find((c) => c.id === id);
    if (!target) return { ok: false, error: 'Case not found in broker queue.' };
    try {
      const { updatedCase, auditEntry } = submitToCeisa(target, BROKER_ACTOR);
      setCases((prev) => prev.map((c) => (c.id === id ? updatedCase : c)));
      setAuditLog((prev) => [auditEntry, ...prev]);
      return { ok: true, pebNumber: auditEntry.pebNumber };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Filing rejected.' };
    }
  };

  return (
    <BrokerContext.Provider
      value={{
        actor: BROKER_ACTOR,
        cases,
        selectedCase,
        selectCase: setSelectedCaseId,
        auditLog,
        submissionCheck,
        applyHsCorrection,
        submitCaseToCeisa,
      }}
    >
      {children}
    </BrokerContext.Provider>
  );
}

export function useBrokerStore(): BrokerContextValue {
  const ctx = useContext(BrokerContext);
  if (!ctx) {
    throw new Error('useBrokerStore must be used inside BrokerProvider');
  }
  return ctx;
}
