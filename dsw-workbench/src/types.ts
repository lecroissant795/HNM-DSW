export type Lang = 'vi' | 'en';
export type UserRole = 'steward' | 'approver' | 'admin';
export type DataCategory = 'MASTER' | 'REFERENCE' | 'OPERATIONAL';
export type GovernanceLifecycleStatus = 'PENDING' | 'VALIDATED' | 'PUBLISHED' | 'REJECTED';
export type BusinessRecordState = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'CLOSED';
export type TableId = 'outlet' | 'channel' | 'outlet_change_request';

export type CrossWorkspaceId =
  | 'table_context'
  | 'approvals_inbox'
  | 'mapping_moving'
  | 'dataset_snapshots'
  | 'admin_registry';

export type TableTabId =
  | 'records'
  | 'duplicates'
  | 'quality'
  | 'history'
  | 'export'
  | 'import'
  | 'rules'
  | 'state_matrix'
  | 'history_config';

export interface BilingualText {
  vi: string;
  en: string;
}

export interface DataModelDef {
  id: string;
  name: string;
  version: string;
  spaces: {
    id: string;
    label: BilingualText;
    tier: 'test' | 'prep' | 'prod';
  }[];
}

export interface ColumnDef {
  key: string;
  label: BilingualText;
  isTechnicalId?: boolean;
  isForeignKey?: {
    targetTable: TableId;
    displayTemplate: string;
  };
  mono?: boolean;
  defaultVisible: boolean;
}

export interface TableMetadata {
  id: TableId;
  physicalName: string;
  rootPackageId: string;
  rootPackageLabel: BilingualText;
  label: BilingualText;
  category: DataCategory;
  ownership: 'ODS_MASTERED' | 'SOURCE_OWNED';
  owningSourceSystem?: string;
  businessKeyField: string;
  matchingEnabled: boolean;
  stateManaged: boolean;
  columns: ColumnDef[];
}

export interface ChannelRecord {
  uoid: string;
  sourceOid?: string;
  sourceSystem?: string;
  channel_code: string;
  channel_name_vi: string;
  channel_name_en: string;
  segment: string;
  current_state: BusinessRecordState;
  governance_status: GovernanceLifecycleStatus;
  updated_at: string;
}

export interface OutletRecord {
  uoid: string;
  sourceOid: string;
  sourceSystem: string;
  outlet_code: string;
  outlet_name: string;
  channel_uoid: string;
  outlet_type: string;
  owner_name: string;
  contact: string;
  ward: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  current_state: BusinessRecordState;
  governance_status: GovernanceLifecycleStatus;
  dq_flag?: 'BLOCKING' | 'WARNING' | null;
  updated_at: string;
}

export interface OutletChangeRequestRecord {
  uoid: string;
  sourceOid: string;
  sourceSystem: string;
  ocr_code: string;
  outlet_uoid: string;
  request_type: BilingualText;
  proposed_address: string;
  sales_rep: string;
  submitted_at: string;
  source_status: 'PENDING' | 'PUBLISHED' | 'REJECTED';
  dq_issue?: string;
  correction_ticket_status?: 'NONE' | 'PENDING_DMS';
}

export interface DataRule {
  ruleId: string;
  tableId: TableId;
  scope: 'FIELD' | 'TABLE';
  layer: 'UI_BEHAVIOR' | 'BACKEND_VALIDATION' | 'DQ_CONTROL';
  targetField?: string;
  name: BilingualText;
  expression: string;
  operations: {
    create: boolean;
    update: boolean;
    delete: boolean;
  };
  severity: 'BLOCKING' | 'WARNING';
  active: boolean;
}

export type IsUpdateMatrix = Record<string, Record<BusinessRecordState, boolean>>;

export interface QualityViolation {
  id: string;
  dimension: 'COMPLETENESS' | 'UNIQUENESS' | 'CONSISTENCY' | 'VALIDITY';
  ruleId: string;
  tableId: TableId;
  recordUoid: string;
  businessCode: string;
  recordLabel: string;
  field: string;
  currentValue: string;
  severity: 'BLOCKING' | 'WARNING';
  message: BilingualText;
  status: 'OPEN' | 'CORRECTION_REQUESTED' | 'RESOLVED';
}

export interface MatchFieldRule {
  id: string;
  field: string;
  label: BilingualText;
  method: 'EXACT' | 'FUZZY_TRIGRAM' | 'GEO_DISTANCE';
  weight: number;
}

export interface MatchCandidateGroup {
  groupId: string;
  score: number;
  status: 'PENDING' | 'MERGED' | 'DISMISSED';
  leftUoid: string;
  rightUoid: string;
  reason: BilingualText;
  impactedFkCount: number;
}

export interface MergeAuditEntry {
  mergeId: string;
  mergedAt: string;
  mergedBy: string;
  survivingCode: string;
  survivingUoid: string;
  retiredCode: string;
  retiredUoid: string;
  realignedFkCount: number;
  undone: boolean;
}

export interface LivingDataSnapshot {
  livingId: string;
  headerUoid: string;
  derivedSeq: number;
  validFrom: string;
  validTo: string | null;
  isCurrent: boolean;
  changedBy: string;
  changeReason: string;
  source: string;
  attributes: {
    outlet_code: string;
    outlet_name: string;
    channel_label: string;
    owner_name: string;
    contact: string;
    ward: string;
    address: string;
    latitude: string;
    longitude: string;
    current_state: BusinessRecordState;
  };
}

export interface ApprovalRequestItem {
  requestId: string;
  tableId: TableId;
  businessCode: string;
  recordName: string;
  operation: 'CREATE' | 'UPDATE' | 'MERGE';
  requestedBy: string;
  requestedAt: string;
  dataSpace: string;
  status: GovernanceLifecycleStatus;
  duplicateCheckScore: number | null;
  rulesPassed: string;
  rejectionReason?: string;
  diffs: {
    field: BilingualText;
    before: string;
    after: string;
  }[];
  stagedPayload?: Partial<OutletRecord>;
}

export interface SourceCorrectionTicket {
  ticketId: string;
  tableId: TableId;
  businessCode: string;
  recordUoid: string;
  sourceOid: string;
  owningSystem: string;
  raisedFrom: 'DG-01' | 'DG-10';
  ruleId?: string;
  reason: string;
  raisedBy: string;
  raisedAt: string;
  status: 'PENDING' | 'RESOLVED';
}

export interface ScreenSpecNote {
  id: string;
  title: BilingualText;
  dgBadge: string;
  pierreComments: string[];
  cdmLdmConfig: string[];
}
