-- Draw Engine Tables

-- ────────────────────────────────────────────
-- DRAW SESSIONS
-- ────────────────────────────────────────────
CREATE TABLE draw_sessions (
    draw_id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id            UUID NOT NULL REFERENCES groups(group_id),
    cycle_id            UUID NOT NULL REFERENCES cycles(cycle_id),
    draw_type           VARCHAR(20) NOT NULL DEFAULT 'LOTTERY',
    status              VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED',
    scheduled_at        TIMESTAMPTZ NOT NULL,
    started_at          TIMESTAMPTZ,
    completed_at        TIMESTAMPTZ,
    eligible_count      INTEGER,
    total_pool_etb      NUMERIC(18,2),
    mfi_reserve_etb     NUMERIC(18,2),
    net_payout_etb      NUMERIC(18,2),
    winner_membership_id UUID REFERENCES group_memberships(membership_id),
    winner_confirmed_by UUID REFERENCES users(user_id),
    randomness_policy   VARCHAR(30),
    draw_seed           TEXT,
    witness_session_id  UUID,
    draw_result_notes   TEXT,
    cancelled_reason    TEXT,
    created_by          UUID NOT NULL REFERENCES users(user_id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_draws_group ON draw_sessions(group_id);
CREATE INDEX idx_draws_cycle ON draw_sessions(cycle_id);
CREATE INDEX idx_draws_status ON draw_sessions(status);

-- ────────────────────────────────────────────
-- DRAW ELIGIBLE POOL (Snapshot at time of draw)
-- ────────────────────────────────────────────
CREATE TABLE draw_eligible_pool (
    pool_entry_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    draw_id             UUID NOT NULL REFERENCES draw_sessions(draw_id),
    membership_id       UUID NOT NULL REFERENCES group_memberships(membership_id),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    eligibility_score   NUMERIC(5,2),
    credit_score        INTEGER,
    inclusion_reason    TEXT,
    snapshot_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(draw_id, membership_id)
);

CREATE INDEX idx_pool_draw ON draw_eligible_pool(draw_id);

-- ────────────────────────────────────────────
-- CO-GUARANTOR RECORDS
-- ────────────────────────────────────────────
CREATE TABLE co_guarantor_records (
    guarantor_record_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    draw_id             UUID NOT NULL REFERENCES draw_sessions(draw_id),
    winner_membership_id UUID NOT NULL REFERENCES group_memberships(membership_id),
    guarantor_membership_id UUID NOT NULL REFERENCES group_memberships(membership_id),
    status              VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    digital_signature   TEXT,
    signed_at           TIMESTAMPTZ,
    triggered_at        TIMESTAMPTZ,
    triggered_reason    TEXT,
    approved_by         UUID REFERENCES users(user_id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_guarantor_draw ON co_guarantor_records(draw_id);
CREATE INDEX idx_guarantor_winner ON co_guarantor_records(winner_membership_id);

-- Enable RLS
ALTER TABLE draw_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE draw_eligible_pool ENABLE ROW LEVEL SECURITY;
ALTER TABLE co_guarantor_records ENABLE ROW LEVEL SECURITY;