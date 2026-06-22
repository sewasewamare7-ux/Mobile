-- Groups and Cycles Tables

-- ────────────────────────────────────────────
-- GROUPS (EQUB POOLS)
-- ────────────────────────────────────────────
CREATE TABLE groups (
    group_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_name          VARCHAR(255) NOT NULL,
    group_type          VARCHAR(20) NOT NULL CHECK (group_type IN ('WEEKLY','MONTHLY')),
    status              VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
    contribution_amount_etb NUMERIC(18,2) NOT NULL,
    member_capacity     INTEGER NOT NULL,
    draw_day_of_week    SMALLINT,
    draw_day_of_month   SMALLINT,
    draw_time_eat       TIME NOT NULL DEFAULT '18:00:00',
    seleme_enabled      BOOLEAN NOT NULL DEFAULT false,
    co_guarantor_required BOOLEAN NOT NULL DEFAULT true,
    co_guarantor_min_count SMALLINT NOT NULL DEFAULT 2,
    collateral_threshold_etb NUMERIC(18,2),
    dagna_enabled       BOOLEAN NOT NULL DEFAULT false,
    dagna_user_id       UUID,
    created_by          UUID NOT NULL REFERENCES users(user_id),
    approved_by         UUID REFERENCES users(user_id),
    approved_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    rule_bundle_id      UUID
);

CREATE INDEX idx_groups_status ON groups(status);
CREATE INDEX idx_groups_type ON groups(group_type);

-- ────────────────────────────────────────────
-- GROUP MEMBERSHIPS
-- ────────────────────────────────────────────
CREATE TABLE group_memberships (
    membership_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id            UUID NOT NULL REFERENCES groups(group_id),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    status              VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    joined_at           TIMESTAMPTZ,
    exited_at           TIMESTAMPTZ,
    draw_sequence       INTEGER,
    has_received_draw   BOOLEAN NOT NULL DEFAULT false,
    draw_received_at    TIMESTAMPTZ,
    substitute_for      UUID REFERENCES group_memberships(membership_id),
    requested_by        UUID REFERENCES users(user_id),
    approved_by         UUID REFERENCES users(user_id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(group_id, user_id)
);

CREATE INDEX idx_memberships_user ON group_memberships(user_id);
CREATE INDEX idx_memberships_group ON group_memberships(group_id);
CREATE INDEX idx_memberships_status ON group_memberships(status);

-- ────────────────────────────────────────────
-- CYCLES
-- ────────────────────────────────────────────
CREATE TABLE cycles (
    cycle_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id            UUID NOT NULL REFERENCES groups(group_id),
    cycle_number        INTEGER NOT NULL,
    status              VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    cycle_start_date    DATE NOT NULL,
    cycle_end_date      DATE,
    contribution_due_at TIMESTAMPTZ NOT NULL,
    draw_scheduled_at   TIMESTAMPTZ,
    draw_executed_at    TIMESTAMPTZ,
    total_pool_etb      NUMERIC(18,2),
    created_by          UUID NOT NULL REFERENCES users(user_id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(group_id, cycle_number)
);

CREATE INDEX idx_cycles_group ON cycles(group_id);
CREATE INDEX idx_cycles_status ON cycles(status);

-- Enable RLS
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE cycles ENABLE ROW LEVEL SECURITY;