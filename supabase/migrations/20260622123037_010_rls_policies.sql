-- RLS Policies for all tables

-- ────────────────────────────────────────────
-- USERS
-- ────────────────────────────────────────────
CREATE POLICY "users_select_own" ON users FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "users_insert_own" ON users FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "users_update_own" ON users FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "users_delete_own" ON users FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ────────────────────────────────────────────
-- KYC SUBMISSIONS
-- ────────────────────────────────────────────
CREATE POLICY "kyc_select_own" ON kyc_submissions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "kyc_insert_own" ON kyc_submissions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "kyc_update_own" ON kyc_submissions FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "kyc_delete_own" ON kyc_submissions FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ────────────────────────────────────────────
-- ROLES & PERMISSIONS (read-only for all)
-- ────────────────────────────────────────────
CREATE POLICY "roles_select" ON roles FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "permissions_select" ON permissions FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "role_permissions_select" ON role_permissions FOR SELECT
  TO authenticated USING (true);

-- ────────────────────────────────────────────
-- USER ROLES
-- ────────────────────────────────────────────
CREATE POLICY "user_roles_select_own" ON user_roles FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "user_roles_insert_staff" ON user_roles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "user_roles_update_staff" ON user_roles FOR UPDATE
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "user_roles_delete_staff" ON user_roles FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ────────────────────────────────────────────
-- GROUPS
-- ────────────────────────────────────────────
CREATE POLICY "groups_select" ON groups FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "groups_insert_staff" ON groups FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "groups_update_staff" ON groups FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "groups_delete_staff" ON groups FOR DELETE
  TO authenticated USING (auth.uid() = created_by);

-- ────────────────────────────────────────────
-- GROUP MEMBERSHIPS
-- ────────────────────────────────────────────
CREATE POLICY "memberships_select_own" ON group_memberships FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "memberships_insert_own" ON group_memberships FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "memberships_update_staff" ON group_memberships FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "memberships_delete_staff" ON group_memberships FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ────────────────────────────────────────────
-- CYCLES
-- ────────────────────────────────────────────
CREATE POLICY "cycles_select" ON cycles FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "cycles_insert_staff" ON cycles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "cycles_update_staff" ON cycles FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "cycles_delete_staff" ON cycles FOR DELETE
  TO authenticated USING (auth.uid() = created_by);

-- ────────────────────────────────────────────
-- CONTRIBUTION SUBMISSIONS
-- ────────────────────────────────────────────
CREATE POLICY "submissions_select_own" ON contribution_submissions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "submissions_insert_own" ON contribution_submissions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "submissions_update_staff" ON contribution_submissions FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "submissions_delete_staff" ON contribution_submissions FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ────────────────────────────────────────────
-- CONTRIBUTION LEDGER
-- ────────────────────────────────────────────
CREATE POLICY "ledger_select_own" ON contribution_ledger FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "ledger_insert_staff" ON contribution_ledger FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = recorded_by);
CREATE POLICY "ledger_update_staff" ON contribution_ledger FOR UPDATE
  TO authenticated USING (auth.uid() = recorded_by);
CREATE POLICY "ledger_delete_staff" ON contribution_ledger FOR DELETE
  TO authenticated USING (auth.uid() = recorded_by);

-- ────────────────────────────────────────────
-- DRAW SESSIONS
-- ────────────────────────────────────────────
CREATE POLICY "draws_select" ON draw_sessions FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "draws_insert_staff" ON draw_sessions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "draws_update_staff" ON draw_sessions FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "draws_delete_staff" ON draw_sessions FOR DELETE
  TO authenticated USING (auth.uid() = created_by);

-- ────────────────────────────────────────────
-- DRAW ELIGIBLE POOL
-- ────────────────────────────────────────────
CREATE POLICY "pool_select" ON draw_eligible_pool FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "pool_insert_staff" ON draw_eligible_pool FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "pool_update_staff" ON draw_eligible_pool FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "pool_delete_staff" ON draw_eligible_pool FOR DELETE
  TO authenticated USING (true);

-- ────────────────────────────────────────────
-- CO-GUARANTOR RECORDS
-- ────────────────────────────────────────────
CREATE POLICY "guarantor_select" ON co_guarantor_records FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "guarantor_insert_staff" ON co_guarantor_records FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "guarantor_update_staff" ON co_guarantor_records FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "guarantor_delete_staff" ON co_guarantor_records FOR DELETE
  TO authenticated USING (true);

-- ────────────────────────────────────────────
-- WITNESS SESSIONS
-- ────────────────────────────────────────────
CREATE POLICY "witness_select" ON witness_sessions FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "witness_insert_staff" ON witness_sessions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "witness_update_staff" ON witness_sessions FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "witness_delete_staff" ON witness_sessions FOR DELETE
  TO authenticated USING (auth.uid() = created_by);

-- ────────────────────────────────────────────
-- WITNESS INVITATIONS
-- ────────────────────────────────────────────
CREATE POLICY "witness_inv_select" ON witness_invitations FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "witness_inv_insert" ON witness_invitations FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "witness_inv_update" ON witness_invitations FOR UPDATE
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "witness_inv_delete" ON witness_invitations FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ────────────────────────────────────────────
-- WITNESS SESSION EVENTS
-- ────────────────────────────────────────────
CREATE POLICY "witness_events_select" ON witness_session_events FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "witness_events_insert" ON witness_session_events FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "witness_events_update" ON witness_session_events FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "witness_events_delete" ON witness_session_events FOR DELETE
  TO authenticated USING (true);

-- ────────────────────────────────────────────
-- CONFIG PARAMETERS
-- ────────────────────────────────────────────
CREATE POLICY "config_select" ON config_parameters FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "config_insert_staff" ON config_parameters FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "config_update_staff" ON config_parameters FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "config_delete_staff" ON config_parameters FOR DELETE
  TO authenticated USING (true);

-- ────────────────────────────────────────────
-- RULES
-- ────────────────────────────────────────────
CREATE POLICY "rules_select" ON rules FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "rules_insert_staff" ON rules FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = authored_by);
CREATE POLICY "rules_update_staff" ON rules FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "rules_delete_staff" ON rules FOR DELETE
  TO authenticated USING (auth.uid() = authored_by);

-- ────────────────────────────────────────────
-- AUDIT EVENTS
-- ────────────────────────────────────────────
CREATE POLICY "audit_select" ON audit_events FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "audit_insert_staff" ON audit_events FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "audit_update_staff" ON audit_events FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "audit_delete_staff" ON audit_events FOR DELETE
  TO authenticated USING (true);

-- ────────────────────────────────────────────
-- NOTIFICATIONS
-- ────────────────────────────────────────────
CREATE POLICY "notifications_select_own" ON notifications FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "notifications_insert_system" ON notifications FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "notifications_update_own" ON notifications FOR UPDATE
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "notifications_delete_own" ON notifications FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ────────────────────────────────────────────
-- EXCEPTION CASES
-- ────────────────────────────────────────────
CREATE POLICY "exceptions_select" ON exception_cases FOR SELECT
  TO authenticated USING (true);
CREATE POLICY "exceptions_insert_staff" ON exception_cases FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "exceptions_update_staff" ON exception_cases FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "exceptions_delete_staff" ON exception_cases FOR DELETE
  TO authenticated USING (true);

-- ────────────────────────────────────────────
-- PENALTY RECORDS
-- ────────────────────────────────────────────
CREATE POLICY "penalties_select_own" ON penalty_records FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "penalties_insert_staff" ON penalty_records FOR INSERT
  TO authenticated WITH CHECK (true);
CREATE POLICY "penalties_update_staff" ON penalty_records FOR UPDATE
  TO authenticated USING (true);
CREATE POLICY "penalties_delete_staff" ON penalty_records FOR DELETE
  TO authenticated USING (true);
