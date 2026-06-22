-- Users and Identity Tables

-- ────────────────────────────────────────────
-- USERS
-- ────────────────────────────────────────────
CREATE TABLE users (
    user_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name       VARCHAR(255) NOT NULL,
    display_name    VARCHAR(100),
    phone_number    VARCHAR(20) UNIQUE NOT NULL,
    email           VARCHAR(255) UNIQUE,
    password_hash   TEXT NOT NULL,
    kyc_level       SMALLINT NOT NULL DEFAULT 0,
    kyc_status      VARCHAR(30) NOT NULL DEFAULT 'UNVERIFIED',
    preferred_lang  VARCHAR(10) NOT NULL DEFAULT 'am',
    is_active       BOOLEAN NOT NULL DEFAULT false,
    is_suspended    BOOLEAN NOT NULL DEFAULT false,
    suspension_reason TEXT,
    suspension_until  TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID REFERENCES users(user_id),
    audit_ref       UUID
);

CREATE INDEX idx_users_phone ON users(phone_number);
CREATE INDEX idx_users_kyc_status ON users(kyc_status);

-- ────────────────────────────────────────────
-- KYC SUBMISSIONS
-- ────────────────────────────────────────────
CREATE TABLE kyc_submissions (
    kyc_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(user_id),
    kyc_level       SMALLINT NOT NULL,
    national_id_url TEXT,
    selfie_url      TEXT,
    bank_proof_url  TEXT,
    residency_url   TEXT,
    status          VARCHAR(30) NOT NULL DEFAULT 'SUBMITTED',
    reviewed_by     UUID REFERENCES users(user_id),
    reviewed_at     TIMESTAMPTZ,
    rejection_reason TEXT,
    submitted_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_kyc_user ON kyc_submissions(user_id);
CREATE INDEX idx_kyc_status ON kyc_submissions(status);

-- ────────────────────────────────────────────
-- ROLES & PERMISSIONS
-- ────────────────────────────────────────────
CREATE TABLE roles (
    role_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_name       VARCHAR(60) UNIQUE NOT NULL,
    role_level      SMALLINT NOT NULL,
    description     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE permissions (
    permission_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    permission_key  VARCHAR(100) UNIQUE NOT NULL,
    description     TEXT
);

CREATE TABLE role_permissions (
    role_id         UUID NOT NULL REFERENCES roles(role_id),
    permission_id   UUID NOT NULL REFERENCES permissions(permission_id),
    granted_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    granted_by      UUID REFERENCES users(user_id),
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE user_roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(user_id),
    role_id         UUID NOT NULL REFERENCES roles(role_id),
    scope_type      VARCHAR(30),
    scope_id        UUID,
    assigned_by     UUID REFERENCES users(user_id),
    assigned_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at      TIMESTAMPTZ,
    UNIQUE(user_id, role_id, scope_type, scope_id)
);

CREATE INDEX idx_user_roles_user ON user_roles(user_id);
CREATE INDEX idx_user_roles_role ON user_roles(role_id);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;