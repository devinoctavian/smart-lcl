import React, { createContext, useContext, useMemo, useState } from 'react';
import { IMPORTER_SEED_SHIPMENTS } from '../data/importerSeed';
import {
  canConfirmImporterReceipt,
  confirmImporterReceipt,
  payImportDuties,
  resolveImporterLink,
} from '../domain/importer';
import { ImporterShipmentView } from '../domain/types';
import { RoleActor } from '../rbac/guards';

const IMPORTER_ACTOR: RoleActor = { id: 'imp-kl-boutique', role: 'IMPORTER' };
const DEFAULT_LINK_TOKEN = 'tok-kl-0412';

interface ImporterContextValue {
  actor: RoleActor;
  linkToken: string;
  shipment: ImporterShipmentView;
  receiptCheck: { allowed: boolean; reason?: string };
  payDuties: () => void;
  attachDeliveryPhoto: (fileName?: string) => void;
  confirmReceipt: () => boolean;
}

const ImporterContext = createContext<ImporterContextValue | null>(null);

export function ImporterProvider({ children }: { children: React.ReactNode }) {
  const [shipment, setShipment] = useState<ImporterShipmentView>(() =>
    resolveImporterLink(DEFAULT_LINK_TOKEN, IMPORTER_SEED_SHIPMENTS)
  );

  const receiptCheck = useMemo(() => canConfirmImporterReceipt(shipment), [shipment]);

  const payDuties = () => {
    setShipment((prev) => payImportDuties(prev, IMPORTER_ACTOR).updatedView);
  };

  const attachDeliveryPhoto = (fileName = 'IMG_KL_BOUTIQUE_0412.jpg') => {
    setShipment((prev) => ({
      ...prev,
      deliveryPhotoName: fileName,
    }));
  };

  const confirmReceipt = (): boolean => {
    if (!shipment.deliveryPhotoName || !receiptCheck.allowed) {
      return false;
    }
    setShipment((prev) =>
      confirmImporterReceipt(prev, prev.deliveryPhotoName!, IMPORTER_ACTOR)
    );
    return true;
  };

  return (
    <ImporterContext.Provider
      value={{
        actor: IMPORTER_ACTOR,
        linkToken: DEFAULT_LINK_TOKEN,
        shipment,
        receiptCheck,
        payDuties,
        attachDeliveryPhoto,
        confirmReceipt,
      }}
    >
      {children}
    </ImporterContext.Provider>
  );
}

export function useImporterStore(): ImporterContextValue {
  const ctx = useContext(ImporterContext);
  if (!ctx) {
    throw new Error('useImporterStore must be used inside ImporterProvider');
  }
  return ctx;
}
