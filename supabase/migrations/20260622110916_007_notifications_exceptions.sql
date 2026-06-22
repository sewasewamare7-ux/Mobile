-- Notifications and Exception Tables

-- ────────────────────────────────────────────
-- NOTIFICATIONS
-- ────────────────────────────────────────────
CREATE TABLE notifications (
    notification_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    notification_type   VARCHAR(60) NOT NULL,
    channel             VARCHAR(20) NOT NULL,
    status              VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    subject             VARCHAR(255),
    body_template_key   VARCHAR(100),
    body_rendered       TEXT,
    reference_entity_type VARCHAR(60),
    reference_entity_id UUID,
    sent_at             TIMESTAMPTZ,
    delivered_at        TIMESTAMPTZ,
    failed_reason       TEXT,
    retry_count         SMALLINT NOT NULL DEFAULT 0,
    max_retries         SMALLINT NOT NULL DEFAULT 3,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_status ON notifications(status);

-- ────────────────────────────────────────────
-- EXCEPTION / DISPUTE CASES
-- ────────────────────────────────────────────
CREATE TABLE exception_cases (
    case_id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_type           VARCHAR(60) NOT NULL,
    status              VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    priority            VARCHAR(10) NOT NULL DEFAULT 'NORMAL',
    reference_entity_type VARCHAR(60),
    reference_entity_id UUID,
    raised_by           UUID REFERENCES users(user_id),
    assigned_to         UUID REFERENCES users(user_id),
    resolution          TEXT,
    resolved_by         UUID REFERENCES users(user_id),
    resolved_at         TIMESTAMPTZ,
    escalated_at        TIMESTAMPTZ,
    escalated_to_role   VARCHAR(60),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_exception_status ON exception_cases(status);
CREATE INDEX idx_exception_type ON exception_cases(case_type);

-- ────────────────────────────────────────────
-- PENALTY RECORDS
-- ────────────────────────────────────────────
CREATE TABLE penalty_records (
    penalty_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    membership_id       UUID NOT NULL REFERENCES group_memberships(membership_id),
    cycle_id            UUID NOT NULL REFERENCES cycles(cycle_id),
    penalty_tier        SMALLINT NOT NULL,
    missed_cycles_count SMALLINT NOT NULL,
    penalty_amount_etb  NUMERIC(18,2) NOT NULL,
    credit_score_drop   INTEGER,
    status              VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    applied_by          UUID REFERENCES users(user_id),
    applied_at          TIMESTAMPTZ,
    waived_by           UUID REFERENCES users(user_id),
    waived_reason       TEXT,
    audit_event_id      UUID,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_penalty_user ON penalty_records(user_id);
CREATE INDEX idx_penalty_status ON penalty_records(status);

-- Enable RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE exception_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE penalty_records ENABLE ROW LEVEL SECURITY;