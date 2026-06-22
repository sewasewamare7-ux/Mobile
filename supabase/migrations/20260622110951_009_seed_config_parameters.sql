-- Seed Configuration Parameters for Phase 1

INSERT INTO config_parameters (param_key, param_value, param_type, formula_reference, editable_roles, phase_scope) VALUES
-- FORMULA-001: Contribution Eligibility Score
('required_contributions_weekly', '1', 'INTEGER', 'F-001', ARRAY['CEO', 'OPS_MANAGER'], ARRAY[1]),
('required_contributions_monthly', '1', 'INTEGER', 'F-001', ARRAY['CEO', 'OPS_MANAGER'], ARRAY[1]),
('eligibility_threshold_pct', '100.0', 'DECIMAL', 'F-001', ARRAY['CEO'], ARRAY[1]),
('grace_window_hours', '48', 'INTEGER', 'F-001', ARRAY['CEO', 'OPS_MANAGER'], ARRAY[1]),

-- FORMULA-002: Late Payment Classification
('due_time_weekly', '10:00', 'TIME', 'F-002', ARRAY['CEO'], ARRAY[1]),
('due_time_monthly', '10:00', 'TIME', 'F-002', ARRAY['CEO'], ARRAY[1]),

-- FORMULA-003: Default Penalty Calculation
('tier1_flat_penalty_etb', '50', 'DECIMAL', 'F-003', ARRAY['CEO', 'CFO'], ARRAY[1]),
('tier2_penalty_etb', '100', 'DECIMAL', 'F-003', ARRAY['CEO', 'CFO'], ARRAY[1]),
('tier2_credit_score_drop', '10', 'INTEGER', 'F-003', ARRAY['CEO', 'CFO'], ARRAY[1]),
('tier2_upper_bound', '3', 'INTEGER', 'F-003', ARRAY['CEO'], ARRAY[1]),
('tier3_penalty_etb', '200', 'DECIMAL', 'F-003', ARRAY['CEO', 'CFO'], ARRAY[1]),
('tier3_co_guarantor_trigger', 'true', 'BOOLEAN', 'F-003', ARRAY['CEO'], ARRAY[1]),
('tier3_suspension_duration_days', '30', 'INTEGER', 'F-003', ARRAY['CEO'], ARRAY[1]),

-- FORMULA-004: Draw Entry Pool Count
('exclude_prior_winners_in_cycle', 'true', 'BOOLEAN', 'F-004', ARRAY['CEO'], ARRAY[1]),
('exclude_suspended_members', 'true', 'BOOLEAN', 'F-004', ARRAY['CEO'], ARRAY[1]),
('exclude_unresolved_guarantors', 'true', 'BOOLEAN', 'F-004', ARRAY['CEO'], ARRAY[1]),

-- FORMULA-005: Draw Winner Selection
('randomness_policy', 'POLICY_CSPRNG', 'ENUM', 'F-005', ARRAY['CEO', 'SYSADMIN'], ARRAY[1]),
('tie_break_policy', 'TIE_BREAK_SENIORITY', 'ENUM', 'F-005', ARRAY['CEO'], ARRAY[1]),
('winner_exclusion_scope', 'CURRENT_CYCLE', 'ENUM', 'F-005', ARRAY['CEO'], ARRAY[1]),
('draw_requires_witness_session', 'true', 'BOOLEAN', 'F-005', ARRAY['CEO'], ARRAY[1]),
('min_witness_attendance_count', '3', 'INTEGER', 'F-005', ARRAY['CEO', 'OPS_MANAGER'], ARRAY[1]),

-- FORMULA-006: Witness Attendance Threshold
('min_witness_attendance_pct', '50.0', 'DECIMAL', 'F-006', ARRAY['CEO'], ARRAY[1]),
('witness_mode', 'ALL_MEMBERS', 'ENUM', 'F-006', ARRAY['CEO'], ARRAY[1]),
('allow_draw_without_witness', 'false', 'BOOLEAN', 'F-006', ARRAY['CEO'], ARRAY[1]),

-- FORMULA-007: Manual Review SLA Timer
('review_sla_hours', '24', 'INTEGER', 'F-007', ARRAY['CEO', 'OPS_MANAGER'], ARRAY[1]),
('escalation_threshold_hours', '48', 'INTEGER', 'F-007', ARRAY['CEO', 'OPS_MANAGER'], ARRAY[1]),
('ceo_escalation_hours', '72', 'INTEGER', 'F-007', ARRAY['CEO'], ARRAY[1]),

-- KYC Configuration
('min_kyc_level_for_draw_eligibility', '2', 'INTEGER', NULL, ARRAY['CEO'], ARRAY[1]),
('min_kyc_level_for_weekly_pool', '2', 'INTEGER', NULL, ARRAY['CEO'], ARRAY[1]),
('min_kyc_level_for_monthly_pool', '3', 'INTEGER', NULL, ARRAY['CEO'], ARRAY[1]),
('kyc_selfie_match_required', 'true', 'BOOLEAN', NULL, ARRAY['CEO', 'SYSADMIN'], ARRAY[1]),

-- Security Configuration
('max_slip_file_size_mb', '10', 'INTEGER', NULL, ARRAY['SYSADMIN'], ARRAY[1]),
('allowed_file_types', 'JPG,PNG,PDF', 'STRING', NULL, ARRAY['SYSADMIN'], ARRAY[1]),
('virus_scan_enabled', 'true', 'BOOLEAN', NULL, ARRAY['SYSADMIN'], ARRAY[1]),
('session_timeout_minutes', '30', 'INTEGER', NULL, ARRAY['SYSADMIN'], ARRAY[1]),
('max_login_attempts', '5', 'INTEGER', NULL, ARRAY['SYSADMIN'], ARRAY[1]),

-- Notification Configuration
('reminder_hours_before_due', '24', 'INTEGER', NULL, ARRAY['CEO', 'OPS_MANAGER'], ARRAY[1]),
('draw_announcement_hours_before', '48', 'INTEGER', NULL, ARRAY['CEO', 'OPS_MANAGER'], ARRAY[1]),
('witness_invite_minutes_before', '60', 'INTEGER', NULL, ARRAY['CEO', 'OPS_MANAGER'], ARRAY[1]),
('notification_language_default', 'am', 'STRING', NULL, ARRAY['CEO'], ARRAY[1]),

-- Group Configuration
('co_guarantor_min_count', '2', 'INTEGER', NULL, ARRAY['CEO'], ARRAY[1]),
('dagna_first_draw_enabled', 'false', 'BOOLEAN', NULL, ARRAY['CEO'], ARRAY[1]),
('witness_recording_retention_days', '365', 'INTEGER', NULL, ARRAY['CEO'], ARRAY[1]);