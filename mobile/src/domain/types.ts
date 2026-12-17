export type UserRole = 'EXPORTER' | 'WAREHOUSE' | 'BROKER' | 'IMPORTER' | 'ADMIN';

export type ShipmentState =
  | 'DRAFT_QUOTE'
  | 'BOOKED_PAID'
  | 'INCOMING_CFS'
  | 'SIZE_MISMATCH_ALERT'
  | 'LOADED_SEALED'
  | 'CUSTOMS_REVIEW'
  | 'HS_FLAGGED'
  | 'CUSTOMS_CLEARED'
  | 'IN_TRANSIT'
  | 'DUTY_PENDING'
  | 'DELIVERED_PAID_OUT';

export type DocStatus = 'Verified' | 'Required' | 'Pending';

export interface ShipmentDoc {
  id: string;
  name: string;
  shipmentId: string;
  status: DocStatus;
  autoFilled: boolean;
  category: 'export' | 'cert' | 'import';
  dueDate?: string;
}

export interface TrackingMilestone {
  done: boolean;
  live: boolean;
  text: string;
  time: string;
}

export interface LandedCostBreakdown {
  freightMYR: number;
  importDutyMYR: number;
  sstMYR: number;
  totalMYR: number;
}

export interface ContainerMatch {
  id: string;
  code: string;
  forwarderName: string;
  corridor: string;
  ratePerCbmMYR: number;
  fillPct: number;
  cutOffDate: string;
  transitDays: string;
  rating: number;
  bestMatch: boolean;
}

export interface ShipmentRecord {
  id: string;
  exporterId: string;
  exporterName: string;
  exporterBankAccount: string;
  importerId: string;
  assignedBrokerId: string | null;
  commodity: string;
  hsCode: string;
  hsFlagged: boolean;
  corridor: string;
  declaredCbm: number;
  measuredCbm: number | null;
  weightKg: number;
  ratePerCbmMYR: number;
  quoteTotalMYR: number;
  exporterMarginMYR: number;
  platformCommissionMYR: number;
  landedCost: LandedCostBreakdown;
  state: ShipmentState;
  disputeStatus: 'NONE' | 'OPEN' | 'RESOLVED';
  etaLabel: string;
  locationLabel: string;
  progressPct: number;
  iot: { temp: string; humidity: string; shock: string };
  containerLoadPlan: {
    containerCode: string;
    fillPct: number;
    bayAssignment: string;
    sealed: boolean;
  };
  milestones: TrackingMilestone[];
  documents: ShipmentDoc[];
}

export interface ExporterShipmentView {
  id: string;
  commodity: string;
  hsCode: string;
  corridor: string;
  declaredCbm: number;
  measuredCbm: number | null;
  weightKg: number;
  ratePerCbmMYR: number;
  quoteTotalMYR: number;
  state: ShipmentState;
  disputeStatus: 'NONE' | 'OPEN' | 'RESOLVED';
  etaLabel: string;
  locationLabel: string;
  progressPct: number;
  iot: { temp: string; humidity: string; shock: string };
  milestones: TrackingMilestone[];
  documents: ShipmentDoc[];
}

export interface WarehouseShipmentView {
  id: string;
  commodity: string;
  corridor: string;
  declaredCbm: number;
  measuredCbm: number | null;
  weightKg: number;
  state: ShipmentState;
  containerLoadPlan: {
    containerCode: string;
    fillPct: number;
    bayAssignment: string;
    sealed: boolean;
  };
}

export interface Container20GP {
  code: string;
  corridor: string;
  capacityCbm: number;
  sealed: boolean;
  sealedAt: string | null;
}

export interface BrokerShipmentView {
  id: string;
  exporterName: string;
  commodity: string;
  hsCode: string;
  hsFlagged: boolean;
  corridor: string;
  declaredCbm: number;
  weightKg: number;
  state: ShipmentState;
  documents: ShipmentDoc[];
}

export interface CustomsAuditEntry {
  readonly id: string;
  readonly shipmentId: string;
  readonly actorId: string;
  readonly action: 'HS_CODE_CORRECTED' | 'SUBMITTED_CEISA_4_0';
  readonly summary: string;
  readonly timestamp: string;
  readonly pebNumber?: string;
}

export interface ImporterShipmentView {
  id: string;
  commodity: string;
  corridor: string;
  state: ShipmentState;
  etaLabel: string;
  locationLabel: string;
  progressPct: number;
  landedCost: LandedCostBreakdown;
  milestones: TrackingMilestone[];
  documents: ShipmentDoc[];
  dutiesPaid: boolean;
  dutyReceiptRef: string | null;
  deliveryPhotoName: string | null;
  payoutTriggered: boolean;
}

export interface AdminShipmentView {
  id: string;
  corridor: string;
  state: ShipmentState;
  disputeStatus: 'NONE' | 'OPEN' | 'RESOLVED';
  commodity: string;
  declaredCbm: number | null;
  measuredCbm: number | null;
  quoteTotalMYR: number;
  platformCommissionMYR: number;
  customsReadOnly: true;
}

export interface ConsolidatorApplicant {
  id: string;
  companyName: string;
  hub: string;
  licenseCode: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface PricingRule {
  id: string;
  corridor: string;
  ratePerCbmMYR: number;
  commissionPct: number;
  isQuietRoute: boolean;
}

export interface DisputeCase {
  id: string;
  shipmentId: string;
  corridor: string;
  issueType: 'SIZE_MISMATCH' | 'DAMAGE_CLAIM' | 'DELAY_FEE';
  exporterClaim: string;
  warehouseProof: string;
  deltaLabel: string;
  status: 'OPEN' | 'RESOLVED';
  resolutionNote?: string;
}

export interface AdminKpiSummary {
  utilisationPct: number;
  shipmentsCount: number;
  revenueMYR: number;
  quietRoute: string;
}

export interface MonthlyAdminReport {
  generatedAt: string;
  utilisationPct: number;
  shipmentsCount: number;
  revenueMYR: number;
  openDisputes: number;
  approvedConsolidators: number;
  csvRows: string[];
}
