import React, { createContext, useContext, useMemo, useState } from 'react';
import { CFS_BATAM_CONTAINER, WAREHOUSE_SEED_LOTS } from '../data/warehouseSeed';
import { round2 } from '../domain/calculations';
import { Container20GP, WarehouseShipmentView } from '../domain/types';
import {
  calculateContainerFillPct,
  canSealContainer,
  ContainerFillTier,
  getContainerFillTier,
  recordWarehouseMeasurement,
} from '../domain/warehouse';
import {
  assertCanModifyWarehouseLoadPlan,
  listShipmentsForRole,
  RoleActor,
} from '../rbac/guards';

const WAREHOUSE_ACTOR: RoleActor = { id: 'cfs-batam-1', role: 'WAREHOUSE' };

interface WarehouseContextValue {
  actor: RoleActor;
  lots: WarehouseShipmentView[];
  selectedLot: WarehouseShipmentView;
  selectLot: (id: string) => void;
  container: Container20GP;
  loadedCbm: number;
  fillPct: number;
  fillTier: ContainerFillTier;
  sealCheck: { allowed: boolean; reason?: string };
  lastScannedLabel: string | null;
  simulateScan: (id: string) => void;
  updateMeasurement: (id: string, measuredCbm: number, weightKg: number) => void;
  flagMismatch: (id: string) => void;
  holdMismatchOutOfContainer: (id: string) => void;
  approveAndLoadLot: (id: string) => void;
  sealContainer: (sealNumber?: string) => boolean;
}

const WarehouseContext = createContext<WarehouseContextValue | null>(null);

export function WarehouseProvider({ children }: { children: React.ReactNode }) {
  const [lots, setLots] = useState<WarehouseShipmentView[]>(() =>
    listShipmentsForRole(WAREHOUSE_SEED_LOTS, { id: WAREHOUSE_ACTOR.id, role: 'WAREHOUSE' })
  );
  const [selectedLotId, setSelectedLotId] = useState<string>(WAREHOUSE_SEED_LOTS[0].id);
  const [container, setContainer] = useState<Container20GP>(CFS_BATAM_CONTAINER);
  const [lastScannedLabel, setLastScannedLabel] = useState<string | null>(null);

  const selectedLot = useMemo(
    () => lots.find((l) => l.id === selectedLotId) ?? lots[0],
    [lots, selectedLotId]
  );

  const assignedLots = useMemo(
    () => lots.filter((l) => l.containerLoadPlan.containerCode === container.code),
    [lots, container.code]
  );

  const loadedCbm = useMemo(
    () =>
      round2(
        assignedLots.reduce(
          (sum, lot) => sum + (lot.measuredCbm ?? lot.declaredCbm),
          0
        )
      ),
    [assignedLots]
  );

  const fillPct = useMemo(
    () => calculateContainerFillPct(loadedCbm, container.capacityCbm),
    [loadedCbm, container.capacityCbm]
  );

  const fillTier = useMemo(() => getContainerFillTier(fillPct), [fillPct]);

  const sealCheck = useMemo(() => canSealContainer(assignedLots), [assignedLots]);

  const simulateScan = (id: string) => {
    assertCanModifyWarehouseLoadPlan(WAREHOUSE_ACTOR);
    setSelectedLotId(id);
    setLastScannedLabel(`LBL-${id}`);
  };

  const updateMeasurement = (id: string, measuredCbm: number, weightKg: number) => {
    assertCanModifyWarehouseLoadPlan(WAREHOUSE_ACTOR);
    setLots((prev) =>
      prev.map((lot) => {
        if (lot.id !== id) return lot;
        return recordWarehouseMeasurement(lot, measuredCbm, weightKg).lot;
      })
    );
  };

  const flagMismatch = (id: string) => {
    assertCanModifyWarehouseLoadPlan(WAREHOUSE_ACTOR);
    setLots((prev) =>
      prev.map((lot) =>
        lot.id === id ? { ...lot, state: 'SIZE_MISMATCH_ALERT' } : lot
      )
    );
  };

  const holdMismatchOutOfContainer = (id: string) => {
    assertCanModifyWarehouseLoadPlan(WAREHOUSE_ACTOR);
    setLots((prev) =>
      prev.map((lot) =>
        lot.id === id
          ? {
              ...lot,
              state: 'SIZE_MISMATCH_ALERT',
              containerLoadPlan: {
                ...lot.containerLoadPlan,
                containerCode: 'HOLD-BAY-CFS',
                bayAssignment: 'Hold Area',
                sealed: false,
              },
            }
          : lot
      )
    );
  };

  const approveAndLoadLot = (id: string) => {
    assertCanModifyWarehouseLoadPlan(WAREHOUSE_ACTOR);
    setLots((prev) =>
      prev.map((lot) => {
        if (lot.id !== id) return lot;
        const verifiedCbm = lot.measuredCbm ?? lot.declaredCbm;
        return {
          ...lot,
          declaredCbm: verifiedCbm,
          measuredCbm: verifiedCbm,
          state: 'INCOMING_CFS',
          containerLoadPlan: {
            ...lot.containerLoadPlan,
            containerCode: container.code,
            bayAssignment: lot.containerLoadPlan.bayAssignment === 'Hold Area' ? 'Row B-04' : lot.containerLoadPlan.bayAssignment,
          },
        };
      })
    );
  };

  const sealContainer = (sealNumber?: string): boolean => {
    assertCanModifyWarehouseLoadPlan(WAREHOUSE_ACTOR);
    if (!sealCheck.allowed || container.sealed) return false;
    setContainer((prev) => ({
      ...prev,
      sealed: true,
      sealedAt: sealNumber ? `Seal ${sealNumber} · Just now` : 'Sealed just now',
    }));
    setLots((prev) =>
      prev.map((lot) =>
        lot.containerLoadPlan.containerCode === container.code
          ? {
              ...lot,
              state: 'LOADED_SEALED',
              containerLoadPlan: { ...lot.containerLoadPlan, sealed: true, fillPct },
            }
          : lot
      )
    );
    return true;
  };

  return (
    <WarehouseContext.Provider
      value={{
        actor: WAREHOUSE_ACTOR,
        lots,
        selectedLot,
        selectLot: setSelectedLotId,
        container,
        loadedCbm,
        fillPct,
        fillTier,
        sealCheck,
        lastScannedLabel,
        simulateScan,
        updateMeasurement,
        flagMismatch,
        holdMismatchOutOfContainer,
        approveAndLoadLot,
        sealContainer,
      }}
    >
      {children}
    </WarehouseContext.Provider>
  );
}

export function useWarehouseStore(): WarehouseContextValue {
  const ctx = useContext(WarehouseContext);
  if (!ctx) {
    throw new Error('useWarehouseStore must be used inside WarehouseProvider');
  }
  return ctx;
}
