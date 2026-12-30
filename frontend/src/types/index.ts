export const UserRoles = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  TECHNICIAN: 'TECHNICIAN',
  VENDOR: 'VENDOR',
} as const;

export type UserRole = (typeof UserRoles)[keyof typeof UserRoles];

export const VerificationStatuses = {
  PENDING: 'PENDING',
  UNDER_REVIEW: 'UNDER_REVIEW',
  MORE_INFO_REQUIRED: 'MORE_INFO_REQUIRED',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED',
  SUSPENDED: 'SUSPENDED',
} as const;

export type VerificationStatus =
  (typeof VerificationStatuses)[keyof typeof VerificationStatuses];

export interface TechnicianProfileSummary {
  id: number;
  workshop_name: string;
  city: string;
  state: string;
  verification_status: VerificationStatus;
  rejection_reason?: string | null;
  verified_at?: string | null;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  mobile: string | null;
  role: UserRole;
  is_active: boolean;
  has_profile_photo?: boolean;
  must_change_password?: boolean;
  password_changed_at?: string | null;
  last_login_at: string | null;
  created_at: string;
  technician_profile?: TechnicianProfileSummary | null;
  unread_notifications_count: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface AdminDashboardData {
  kpis: {
    total_technicians: number;
    pending_verifications: number;
    verified_technicians: number;
    total_vendors: number;
    pending_vendors?: number;
    verified_vendors?: number;
    total_parts?: number;
    active_parts?: number;
    out_of_stock_parts?: number;
    our_stock_parts?: number;
    supplier_stock_parts?: number;
    pending_parts_requests: number;
    active_quotations: number;
    confirmed_orders: number;
    shipped_orders?: number;
    awaiting_payment_orders?: number;
    completed_orders?: number;
    pending_payments: number;
    verified_payments?: number;
    total_warehouse_stock: number;
    vendor_stock: number;
    pending_procurement: number;
    dispatched_orders: number;
    delivered_orders?: number;
    open_disputes?: number;
  };
  inventory_split: Array<{
    name: string;
    quantity: number;
    value: number;
  }>;
  request_pipeline: Array<{
    status: string;
    count: number;
  }>;
  recent_audit_logs: AuditLogEntry[];
  system: {
    database: string;
    driver: string;
    total_tables: number;
    part_categories: number;
    vehicle_brands: number;
  };
}

export interface TechnicianDashboardData {
  verification_status: VerificationStatus;
  can_request_parts: boolean;
  profile: TechnicianProfileSummary | null;
  counts: {
    parts_requests: number;
    active_quotations: number;
    active_orders: number;
    pending_payments: number;
    dispatched_orders: number;
    delivered_orders?: number;
    completed_orders?: number;
  };
  recent_notifications: AppNotification[];
}

export interface AuditLogEntry {
  id: number;
  user_id: number | null;
  user_name: string | null;
  user_role: string | null;
  action: string;
  module: string;
  entity_type: string | null;
  entity_id: string | null;
  description: string | null;
  ip_address: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface AppNotification {
  id: number;
  event_type: string;
  title: string;
  message: string;
  severity: 'info' | 'success' | 'warning' | 'danger';
  action_url: string | null;
  read_at: string | null;
  created_at: string;
}

export interface SystemSetting {
  id: number;
  key: string;
  group: string;
  value: string | null;
  type: 'string' | 'boolean' | 'integer' | 'decimal' | 'json';
  label: string;
  description: string | null;
  is_public: boolean;
  updated_at: string;
}

export interface ModuleStatusItem {
  module: string;
  phase: string;
  tables: Array<{ name: string; count: number; exists: boolean }>;
  description: string;
}

export type DocumentType =
  | 'WORKSHOP_FRONT'
  | 'VISITING_CARD'
  | 'IDENTITY_PROOF'
  | 'ADDRESS_PROOF'
  | 'LIVE_SELFIE';

export type DocumentReviewStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'REUPLOAD_REQUIRED';

export interface TechnicianDocumentItem {
  id: number;
  document_type: DocumentType;
  label: string;
  original_name: string;
  mime_type: string;
  file_size: number;
  sha256_hash?: string | null;
  capture_source: 'UPLOAD' | 'CAMERA';
  metadata?: Record<string, unknown> | null;
  review_status: DocumentReviewStatus;
  review_notes: string | null;
  reviewer_name?: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at?: string;
}

export interface DocumentChecklistItem {
  document_type: DocumentType;
  label: string;
  allows_pdf?: boolean;
  required?: boolean;
  uploaded: boolean;
  document: TechnicianDocumentItem | null;
}

export interface VerificationHistoryItem {
  id: number;
  from_status: string | null;
  to_status: string;
  notes: string | null;
  acted_by_name: string | null;
  acted_by_role: string | null;
  created_at: string;
}

export interface TechnicianVerificationResponse {
  profile: {
    id: number;
    full_name: string;
    email: string;
    mobile: string;
    mobile_verified_at: string | null;
    workshop_name: string;
    workshop_address: string;
    city: string;
    district: string;
    state: string;
    pincode: string;
    years_of_experience: number;
    business_details: string | null;
    gstin: string | null;
    verification_status: VerificationStatus;
    rejection_reason: string | null;
    submitted_at: string | null;
    verified_at: string | null;
    can_upload_documents: boolean;
    can_request_parts: boolean;
  };
  checklist: DocumentChecklistItem[];
  all_documents_uploaded: boolean;
  history: VerificationHistoryItem[];
}

export interface TechnicianListItem {
  id: number;
  user_id: number;
  name: string;
  email: string;
  mobile: string;
  mobile_verified: boolean;
  is_active: boolean;
  workshop_name: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  years_of_experience: number;
  verification_status: VerificationStatus;
  documents_uploaded_count: number;
  documents_required_count: number;
  documents_approved_count: number;
  submitted_at: string | null;
  verified_at: string | null;
  created_at: string;
}

export interface TechnicianSummaryCounts {
  ALL: number;
  PENDING: number;
  UNDER_REVIEW: number;
  MORE_INFO_REQUIRED: number;
  VERIFIED: number;
  REJECTED: number;
  SUSPENDED: number;
}

export interface TechnicianDetail {
  id: number;
  user: {
    id: number;
    name: string;
    email: string;
    mobile: string;
    mobile_verified_at: string | null;
    is_active: boolean;
    last_login_at: string | null;
    created_at: string;
  };
  workshop_name: string;
  workshop_address: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  years_of_experience: number;
  business_details: string | null;
  gstin: string | null;
  verification_status: VerificationStatus;
  approval_email_status?: string | null;
  approval_email_error?: string | null;
  can_retry_credentials?: boolean;
  allowed_next_statuses: VerificationStatus[];
  rejection_reason: string | null;
  admin_notes: string | null;
  submitted_at: string | null;
  verified_at: string | null;
  verifier_name: string | null;
  checklist: DocumentChecklistItem[];
  history: VerificationHistoryItem[];
}
