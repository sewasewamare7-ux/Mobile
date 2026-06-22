-- Contribution Submissions (Phase 1 — Manual Proof)

-- ────────────────────────────────────────────
-- CONTRIBUTION SUBMISSIONS
-- ────────────────────────────────────────────
CREATE TABLE contribution_submissions (
    submission_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    group_id            UUID NOT NULL REFERENCES groups(group_id),
    cycle_id            UUID NOT NULL REFERENCES cycles(cycle_id),
    membership_id       UUID NOT NULL REFERENCES group_memberships(membership_id),

    -- Submission data
    contribution_amount_etb   NUMERIC(18,2) NOT NULL,
    declared_payment_date     DATE NOT NULL,
    bank_name                 VARCHAR(100) NOT NULL,
    bank_branch               VARCHAR(150),
    bank_account_number       VARCHAR(50),
    transaction_reference     VARCHAR(100),
    depositor_name            VARCHAR(255) NOT NULL,
    payment_slip_url          TEXT NOT NULL,
    form_data_json            JSONB,
    member_notes              TEXT,

    -- Submission metadata
    status                    VARCHAR(30) NOT NULL DEFAULT 'SUBMITTED',
    source_channel            VARCHAR(20) NOT NULL DEFAULT 'MOBILE',
    submitted_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    payment_lateness_status   VARCHAR(20),

    -- Review data
    reviewed_by               UUID REFERENCES users(user_id),
    reviewed_at               TIMESTAMPTZ,
    reviewer_notes            TEXT,
    rejection_reason          TEXT,
    clarification_request     TEXT,
    clarification_response    TEXT,
    clarification_due_at      TIMESTAMPTZ,

    -- Duplicate / fraud checks
    duplicate_check_passed    BOOLEAN,
    fraud_check_passed        BOOLEAN,
    fraud_flag_reason         TEXT,

    -- Approval chain
    first_approved_by         UUID REFERENCES users(user_id),
    final_approved_by         UUID REFERENCES users(user_id),
    approved_at               TIMESTAMPTZ,

    -- Audit
    audit_event_id            UUID,
    created_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_submissions_user_cycle ON contribution_submissions(user_id, cycle_id);
CREATE INDEX idx_submissions_status ON contribution_submissions(status);
CREATE INDEX idx_submissions_group_cycle ON contribution_submissions(group_id, cycle_id);
CREATE INDEX idx_submissions_submitted_at ON contribution_submissions(submitted_at);

-- ────────────────────────────────────────────
-- CONTRIBUTION LEDGER
-- ────────────────────────────────────────────
CREATE TABLE contribution_ledger (
    ledger_id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    group_id            UUID NOT NULL REFERENCES groups(group_id),
    cycle_id            UUID NOT NULL REFERENCES cycles(cycle_id),
    submission_id       UUID NOT NULL REFERENCES contribution_submissions(submission_id),
    approved_amount_etb NUMERIC(18,2) NOT NULL,
    running_balance_etb NUMERIC(18,2) NOT NULL,
    entry_type          VARCHAR(30) NOT NULL,
    recorded_by         UUID NOT NULL REFERENCES users(user_id),
    recorded_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    audit_event_id      UUID,
    UNIQUE(submission_id)
);

CREATE INDEX idx_ledger_user ON contribution_ledger(user_id);
CREATE INDEX idx_ledger_cycle ON contribution_ledger(cycle_id);

-- Enable RLS
ALTER TABLE contribution_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE contribution_ledger ENABLE ROW LEVEL SECURITY;