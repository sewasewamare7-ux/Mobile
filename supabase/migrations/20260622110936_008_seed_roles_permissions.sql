-- Seed Roles and Permissions

-- ────────────────────────────────────────────
-- ROLES
-- ────────────────────────────────────────────
INSERT INTO roles (role_name, role_level, description) VALUES
('CEO', 1, 'CEO / Top-Level Authorized User'),
('BOARD', 2, 'Board / Executive Approver'),
('SYSADMIN', 3, 'CTO / System Administrator'),
('CFO', 4, 'CFO / Finance Director'),
('OPS_MANAGER', 5, 'Operations Manager'),
('FINANCE_OFFICER', 6, 'Finance Officer / Verification Officer'),
('GROUP_ADMIN', 7, 'Moderator / Group Admin (Dagna)'),
('AUDITOR', 8, 'Auditor / Compliance Reviewer'),
('SUPPORT', 9, 'Support Agent'),
('MEMBER', 10, 'Member'),
('GUEST', 11, 'Guest / Applicant');

-- ────────────────────────────────────────────
-- PERMISSIONS
-- ────────────────────────────────────────────
INSERT INTO permissions (permission_key, description) VALUES
('CREATE_GLOBAL_RULE', 'Create global rules'),
('APPROVE_GLOBAL_RULE', 'Approve global rules'),
('PUBLISH_RULE', 'Publish approved rules'),
('EDIT_CONFIG_PARAMS', 'Edit configurable parameters'),
('CREATE_GROUP', 'Create groups'),
('APPROVE_GROUP', 'Approve group activation'),
('REVIEW_CONTRIBUTION', 'Review contribution proof'),
('APPROVE_CONTRIBUTION', 'Approve contribution'),
('REJECT_CONTRIBUTION', 'Reject contribution'),
('SUBMIT_CONTRIBUTION', 'Submit contribution proof'),
('SCHEDULE_DRAW', 'Schedule draw'),
('START_WITNESS_SESSION', 'Start witness session'),
('EXECUTE_DRAW', 'Execute draw'),
('VIEW_AUDIT_LOGS', 'View audit logs'),
('EXPORT_REPORTS', 'Export reports'),
('ACTIVATE_PHASE_GATE', 'Activate phase gate'),
('MANAGE_USER_ROLES', 'Manage user roles'),
('VIEW_MEMBER_DASHBOARD', 'View member dashboard'),
('MANAGE_KYC', 'Manage KYC submissions'),
('OVERRIDE_THRESHOLD', 'Override attendance threshold'),
('APPROVE_LOAN', 'Approve loans (Phase 3)'),
('WAIVE_PENALTY', 'Waive penalties'),
('ESCALATE_EXCEPTION', 'Escalate exception cases');

-- ────────────────────────────────────────────
-- ROLE PERMISSIONS ASSIGNMENTS
-- ────────────────────────────────────────────
-- CEO (Level 1) - All permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r CROSS JOIN permissions p
WHERE r.role_name = 'CEO';

-- BOARD - View and approve rules
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.role_name = 'BOARD' 
AND p.permission_key IN ('APPROVE_GLOBAL_RULE', 'VIEW_AUDIT_LOGS', 'EXPORT_REPORTS', 'VIEW_MEMBER_DASHBOARD');

-- SYSADMIN - Technical permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.role_name = 'SYSADMIN' 
AND p.permission_key IN ('PUBLISH_RULE', 'EDIT_CONFIG_PARAMS', 'CREATE_GROUP', 'MANAGE_USER_ROLES', 'VIEW_AUDIT_LOGS', 'EXPORT_REPORTS', 'VIEW_MEMBER_DASHBOARD');

-- CFO - Financial permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.role_name = 'CFO' 
AND p.permission_key IN ('EDIT_CONFIG_PARAMS', 'VIEW_AUDIT_LOGS', 'EXPORT_REPORTS', 'VIEW_MEMBER_DASHBOARD', 'APPROVE_LOAN', 'WAIVE_PENALTY');

-- OPS_MANAGER - Operations permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.role_name = 'OPS_MANAGER' 
AND p.permission_key IN ('CREATE_GROUP', 'APPROVE_GROUP', 'REVIEW_CONTRIBUTION', 'APPROVE_CONTRIBUTION', 'REJECT_CONTRIBUTION', 'SCHEDULE_DRAW', 'START_WITNESS_SESSION', 'EXECUTE_DRAW', 'VIEW_AUDIT_LOGS', 'EXPORT_REPORTS', 'VIEW_MEMBER_DASHBOARD', 'ESCALATE_EXCEPTION', 'MANAGE_KYC');

-- FINANCE_OFFICER - Verification permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.role_name = 'FINANCE_OFFICER' 
AND p.permission_key IN ('REVIEW_CONTRIBUTION', 'APPROVE_CONTRIBUTION', 'REJECT_CONTRIBUTION', 'VIEW_MEMBER_DASHBOARD');

-- GROUP_ADMIN - Group-level permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.role_name = 'GROUP_ADMIN' 
AND p.permission_key IN ('CREATE_GROUP', 'SCHEDULE_DRAW', 'START_WITNESS_SESSION', 'EXECUTE_DRAW', 'VIEW_MEMBER_DASHBOARD');

-- AUDITOR - Read-only permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.role_name = 'AUDITOR' 
AND p.permission_key IN ('VIEW_AUDIT_LOGS', 'EXPORT_REPORTS', 'VIEW_MEMBER_DASHBOARD');

-- SUPPORT - Support permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.role_name = 'SUPPORT' 
AND p.permission_key IN ('VIEW_MEMBER_DASHBOARD', 'ESCALATE_EXCEPTION');

-- MEMBER - Member permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.role_name = 'MEMBER' 
AND p.permission_key IN ('SUBMIT_CONTRIBUTION', 'VIEW_MEMBER_DASHBOARD');

-- GUEST - No permissions (pre-registration)