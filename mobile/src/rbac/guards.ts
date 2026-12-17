import {
  AdminShipmentView,
  BrokerShipmentView,
  ExporterShipmentView,
  ImporterShipmentView,
  ShipmentRecord,
  UserRole,
  WarehouseShipmentView,
} from '../domain/types';

export interface RoleActor {
  id: string;
  role: UserRole;
}

export class RbacForbiddenError extends Error {
  readonly statusCode = 403;

  constructor(message: string) {
    super(message);
    this.name = 'RbacForbiddenError';
  }
}

/**
 * Enforces read-only audit trail integrity: only assigned Customs Brokers can mutate/submit customs filings.
 */
export function assertCanEditFiledCustoms(actor: RoleActor): void {
  if (actor.role !== 'BROKER') {
    throw new RbacForbiddenError(
      `Role ${actor.role} cannot modify or submit customs filings (audit trail is read-only).`
    );
  }
}

/**
 * Enforces CFS warehouse authority: only Warehouse Operators may edit 20GP load plans or seal containers.
 */
export function assertCanModifyWarehouseLoadPlan(actor: RoleActor): void {
  if (actor.role !== 'WAREHOUSE') {
    throw new RbacForbiddenError(
      `Role ${actor.role} cannot modify CFS warehouse load plans or container seals.`
    );
  }
}

/**
 * Enforces buyer receipt authority: only Malaysian Importers may pay destination duties or confirm delivery receipt.
 */
export function assertCanConfirmImporterReceipt(actor: RoleActor): void {
  if (actor.role !== 'IMPORTER') {
    throw new RbacForbiddenError(
      `Role ${actor.role} cannot pay destination duties or confirm importer delivery receipt.`
    );
  }
}

/**
 * Enforces Platform Admin authority: only Platform Admins may approve consolidators,
 * update pricing/commission rules, resolve disputes, or export platform reports.
 */
export function assertCanManageAdminOperations(actor: RoleActor): void {
  if (actor.role !== 'ADMIN') {
    throw new RbacForbiddenError(
      `Role ${actor.role} cannot perform Platform Admin operations.`
    );
  }
}

/**
 * Projects a canonical ShipmentRecord into the strict RBAC-safe payload for the caller's role.
 * Throws RbacForbiddenError (403) when the caller is not authorized to view the shipment.
 */
export function projectShipmentForRole(
  shipment: ShipmentRecord,
  actor: { id: string; role: 'EXPORTER' }
): ExporterShipmentView;
export function projectShipmentForRole(
  shipment: ShipmentRecord,
  actor: { id: string; role: 'WAREHOUSE' }
): WarehouseShipmentView;
export function projectShipmentForRole(
  shipment: ShipmentRecord,
  actor: { id: string; role: 'BROKER' }
): BrokerShipmentView;
export function projectShipmentForRole(
  shipment: ShipmentRecord,
  actor: { id: string; role: 'IMPORTER' }
): ImporterShipmentView;
export function projectShipmentForRole(
  shipment: ShipmentRecord,
  actor: { id: string; role: 'ADMIN' }
): AdminShipmentView;
export function projectShipmentForRole(
  shipment: ShipmentRecord,
  actor: RoleActor
):
  | ExporterShipmentView
  | WarehouseShipmentView
  | BrokerShipmentView
  | ImporterShipmentView
  | AdminShipmentView
  | Record<string, unknown>;
export function projectShipmentForRole(
  shipment: ShipmentRecord,
  actor: RoleActor
):
  | ExporterShipmentView
  | WarehouseShipmentView
  | BrokerShipmentView
  | ImporterShipmentView
  | AdminShipmentView
  | Record<string, unknown> {
  switch (actor.role) {
    case 'EXPORTER': {
      if (shipment.exporterId !== actor.id) {
        throw new RbacForbiddenError('Exporter cannot view another exporter shipment.');
      }
      return {
        id: shipment.id,
        commodity: shipment.commodity,
        hsCode: shipment.hsCode,
        corridor: shipment.corridor,
        declaredCbm: shipment.declaredCbm,
        measuredCbm: shipment.measuredCbm,
        weightKg: shipment.weightKg,
        ratePerCbmMYR: shipment.ratePerCbmMYR,
        quoteTotalMYR: shipment.quoteTotalMYR,
        state: shipment.state,
        disputeStatus: shipment.disputeStatus,
        etaLabel: shipment.etaLabel,
        locationLabel: shipment.locationLabel,
        progressPct: shipment.progressPct,
        iot: shipment.iot,
        milestones: shipment.milestones,
        documents: shipment.documents,
      };
    }

    case 'WAREHOUSE': {
      return {
        id: shipment.id,
        commodity: shipment.commodity,
        corridor: shipment.corridor,
        declaredCbm: shipment.declaredCbm,
        measuredCbm: shipment.measuredCbm,
        weightKg: shipment.weightKg,
        state: shipment.state,
        containerLoadPlan: shipment.containerLoadPlan,
      };
    }

    case 'BROKER': {
      if (shipment.assignedBrokerId !== actor.id) {
        throw new RbacForbiddenError('Customs broker can only access assigned cases.');
      }
      return {
        id: shipment.id,
        exporterName: shipment.exporterName,
        commodity: shipment.commodity,
        hsCode: shipment.hsCode,
        hsFlagged: shipment.hsFlagged,
        corridor: shipment.corridor,
        declaredCbm: shipment.declaredCbm,
        weightKg: shipment.weightKg,
        state: shipment.state,
        documents: shipment.documents,
      };
    }

    case 'IMPORTER': {
      if (shipment.importerId !== actor.id) {
        throw new RbacForbiddenError('Importer can only access own shipment via link.');
      }
      return {
        id: shipment.id,
        commodity: shipment.commodity,
        corridor: shipment.corridor,
        state: shipment.state,
        etaLabel: shipment.etaLabel,
        locationLabel: shipment.locationLabel,
        progressPct: shipment.progressPct,
        landedCost: shipment.landedCost,
        milestones: shipment.milestones,
        documents: shipment.documents.filter((d) => d.category !== 'export'),
        dutiesPaid: shipment.state === 'DELIVERED_PAID_OUT',
        dutyReceiptRef:
          shipment.state === 'DELIVERED_PAID_OUT' ? `DUTY-MY-${shipment.id.slice(-4)}` : null,
        deliveryPhotoName: null,
        payoutTriggered: shipment.state === 'DELIVERED_PAID_OUT',
      };
    }

    case 'ADMIN': {
      const isDisputeOpen = shipment.disputeStatus === 'OPEN';
      return {
        id: shipment.id,
        corridor: shipment.corridor,
        state: shipment.state,
        disputeStatus: shipment.disputeStatus,
        commodity: isDisputeOpen ? shipment.commodity : '*** MASKED ***',
        declaredCbm: isDisputeOpen ? shipment.declaredCbm : null,
        measuredCbm: isDisputeOpen ? shipment.measuredCbm : null,
        quoteTotalMYR: shipment.quoteTotalMYR,
        platformCommissionMYR: shipment.platformCommissionMYR,
        customsReadOnly: true,
      };
    }
  }
}

/**
 * Returns only the shipments visible to the given actor, projected to their RBAC view.
 */
export function listShipmentsForRole(
  shipments: ShipmentRecord[],
  actor: { id: string; role: 'EXPORTER' }
): ExporterShipmentView[];
export function listShipmentsForRole(
  shipments: ShipmentRecord[],
  actor: { id: string; role: 'WAREHOUSE' }
): WarehouseShipmentView[];
export function listShipmentsForRole(
  shipments: ShipmentRecord[],
  actor: { id: string; role: 'BROKER' }
): BrokerShipmentView[];
export function listShipmentsForRole(
  shipments: ShipmentRecord[],
  actor: { id: string; role: 'IMPORTER' }
): ImporterShipmentView[];
export function listShipmentsForRole(
  shipments: ShipmentRecord[],
  actor: { id: string; role: 'ADMIN' }
): AdminShipmentView[];
export function listShipmentsForRole(
  shipments: ShipmentRecord[],
  actor: RoleActor
): Array<
  | ExporterShipmentView
  | WarehouseShipmentView
  | BrokerShipmentView
  | ImporterShipmentView
  | AdminShipmentView
  | Record<string, unknown>
>;
export function listShipmentsForRole(
  shipments: ShipmentRecord[],
  actor: RoleActor
): Array<
  | ExporterShipmentView
  | WarehouseShipmentView
  | BrokerShipmentView
  | ImporterShipmentView
  | AdminShipmentView
  | Record<string, unknown>
> {
  return shipments.flatMap((s) => {
    try {
      return [projectShipmentForRole(s, actor)];
    } catch (err) {
      if (err instanceof RbacForbiddenError) {
        return [];
      }
      throw err;
    }
  });
}
