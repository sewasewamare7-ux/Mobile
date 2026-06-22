export type UserRole = 'CEO' | 'BOARD' | 'SYSADMIN' | 'CFO' | 'OPS_MANAGER' | 'FINANCE_OFFICER' | 'GROUP_ADMIN' | 'AUDITOR' | 'SUPPORT' | 'MEMBER' | 'GUEST';

export interface User {
  user_id: string;
  full_name: string;
  display_name: string | null;
  phone_number: string;
  email: string | null;
  kyc_level: number;
  kyc_status: string;
  preferred_lang: 'am' | 'en';
  is_active: boolean;
  is_suspended: boolean;
  roles: UserRole[];
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface LoginCredentials {
  phone_number: string;
  password: string;
}

export interface RegisterData {
  full_name: string;
  phone_number: string;
  email?: string;
  password: string;
  preferred_lang: 'am' | 'en';
}

export interface KYCSubmission {
  kyc_id: string;
  user_id: string;
  kyc_level: number;
  national_id_url: string | null;
  selfie_url: string | null;
  bank_proof_url: string | null;
  residency_url: string | null;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
  reviewed_by: string | null;
  reviewed_at: string | null;
  rejection_reason: string | null;
  submitted_at: string;
}

export interface Group {
  group_id: string;
  group_name: string;
  group_type: 'WEEKLY' | 'MONTHLY';
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED' | 'CLOSED';
  contribution_amount_etb: number;
  member_capacity: number;
  draw_day_of_week: number | null;
  draw_day_of_month: number | null;
  draw_time_eat: string;
  co_guarantor_required: boolean;
  co_guarantor_min_count: number;
  created_at: string;
}

export interface GroupMembership {
  membership_id: string;
  group_id: string;
  user_id: string;
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'EXITED' | 'SUBSTITUTED';
  joined_at: string | null;
  draw_sequence: number | null;
  has_received_draw: boolean;
  group?: Group;
}

export interface Cycle {
  cycle_id: string;
  group_id: string;
  cycle_number: number;
  status: 'PENDING' | 'ACTIVE' | 'DRAW_SCHEDULED' | 'DRAW_COMPLETE' | 'CLOSED';
  cycle_start_date: string;
  cycle_end_date: string | null;
  contribution_due_at: string;
  draw_scheduled_at: string | null;
  total_pool_etb: number | null;
}

export interface ContributionSubmission {
  submission_id: string;
  user_id: string;
  group_id: string;
  cycle_id: string;
  membership_id: string;
  contribution_amount_etb: number;
  declared_payment_date: string;
  bank_name: string;
  bank_branch: string | null;
  bank_account_number: string | null;
  transaction_reference: string | null;
  depositor_name: string;
  payment_slip_url: string;
  form_data_json: Record<string, any> | null;
  member_notes: string | null;
  status: 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'NEEDS_CLARIFICATION' | 'DUPLICATE_FLAGGED' | 'FRAUD_REVIEW' | 'ARCHIVED';
  source_channel: 'MOBILE' | 'WEB';
  submitted_at: string;
  payment_lateness_status: 'ON_TIME' | 'LATE' | 'OVERDUE' | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  reviewer_notes: string | null;
  rejection_reason: string | null;
  clarification_request: string | null;
  clarification_response: string | null;
  duplicate_check_passed: boolean | null;
  fraud_check_passed: boolean | null;
  approved_at: string | null;
}

export interface DrawSession {
  draw_id: string;
  group_id: string;
  cycle_id: string;
  draw_type: 'LOTTERY' | 'SELEME' | 'DAGNA';
  status: 'SCHEDULED' | 'WITNESS_OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'FAILED';
  scheduled_at: string;
  started_at: string | null;
  completed_at: string | null;
  eligible_count: number | null;
  total_pool_etb: number | null;
  net_payout_etb: number | null;
  winner_membership_id: string | null;
  witness_session_id: string | null;
}

export interface WitnessSession {
  session_id: string;
  draw_id: string | null;
  group_id: string;
  cycle_id: string;
  witness_mode: 'ALL_MEMBERS' | 'SELECTED_MEMBERS' | 'HYBRID';
  status: 'CREATED' | 'INVITATIONS_SENT' | 'COUNTDOWN' | 'LIVE' | 'DRAW_EXECUTING' | 'DRAW_COMPLETE' | 'ARCHIVING' | 'ARCHIVED' | 'CANCELLED';
  countdown_duration_minutes: number;
  countdown_started_at: string | null;
  countdown_ends_at: string | null;
  stream_started_at: string | null;
  stream_ended_at: string | null;
  recording_url: string | null;
  attendance_count: number;
  min_attendance_met: boolean | null;
}

export interface Notification {
  notification_id: string;
  user_id: string;
  notification_type: string;
  channel: 'IN_APP' | 'SMS' | 'EMAIL' | 'PUSH';
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED';
  subject: string | null;
  body_rendered: string | null;
  reference_entity_type: string | null;
  reference_entity_id: string | null;
  sent_at: string | null;
  created_at: string;
}

export interface AuditEvent {
  audit_id: string;
  event_type: string;
  entity_type: string | null;
  entity_id: string | null;
  performed_by: string | null;
  source_channel: string | null;
  event_payload: Record<string, any> | null;
  previous_state: Record<string, any> | null;
  new_state: Record<string, any> | null;
  event_at: string;
}

export interface ConfigParameter {
  param_id: string;
  param_key: string;
  param_value: string;
  param_type: 'STRING' | 'INTEGER' | 'DECIMAL' | 'BOOLEAN' | 'ENUM' | 'TIME' | 'JSON';
  formula_reference: string | null;
  editable_roles: string[];
  min_value: string | null;
  max_value: string | null;
  allowed_values: string[];
  phase_scope: number[];
  version: string;
}

export interface Rule {
  rule_id: string;
  rule_name: string;
  rule_category: string;
  version: string;
  status: 'DRAFT' | 'INTERNAL_REVIEW' | 'COMPLIANCE_REVIEW' | 'CEO_APPROVAL' | 'APPROVED' | 'PUBLISHED' | 'ACTIVE' | 'SUPERSEDED' | 'ARCHIVED';
  description: string;
  authored_by: string;
  approved_by: string | null;
  effective_date: string | null;
  phase_scope: number[];
  parameter_keys: string[];
  change_reason: string | null;
  is_emergency_change: boolean;
  created_at: string;
}

export interface ExceptionCase {
  case_id: string;
  case_type: 'DUPLICATE_PROOF' | 'AMOUNT_MISMATCH' | 'FRAUD_SUSPICION' | 'GUARANTOR_DISPUTE' | 'DRAW_CHALLENGE' | 'API_FAILURE';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'ESCALATED';
  priority: 'NORMAL' | 'HIGH' | 'URGENT';
  reference_entity_type: string | null;
  reference_entity_id: string | null;
  raised_by: string | null;
  assigned_to: string | null;
  resolution: string | null;
  resolved_by: string | null;
  resolved_at: string | null;
  escalated_at: string | null;
  escalated_to_role: string | null;
}

export interface PenaltyRecord {
  penalty_id: string;
  user_id: string;
  membership_id: string;
  cycle_id: string;
  penalty_tier: 1 | 2 | 3;
  missed_cycles_count: number;
  penalty_amount_etb: number;
  credit_score_drop: number | null;
  status: 'PENDING' | 'APPLIED' | 'WAIVED' | 'APPEALED' | 'REVERSED';
  applied_by: string | null;
  applied_at: string | null;
  waived_by: string | null;
  waived_reason: string | null;
}

export interface ContributionLedger {
  ledger_id: string;
  user_id: string;
  group_id: string;
  cycle_id: string;
  submission_id: string;
  approved_amount_etb: number;
  running_balance_etb: number;
  entry_type: 'CONTRIBUTION' | 'PENALTY' | 'REVERSAL' | 'ADJUSTMENT';
  recorded_by: string;
  recorded_at: string;
}
