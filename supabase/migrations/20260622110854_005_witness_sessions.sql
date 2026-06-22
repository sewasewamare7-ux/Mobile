-- Live Video Witness Tables

-- ────────────────────────────────────────────
-- WITNESS SESSIONS
-- ────────────────────────────────────────────
CREATE TABLE witness_sessions (
    session_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    draw_id             UUID REFERENCES draw_sessions(draw_id),
    group_id            UUID NOT NULL REFERENCES groups(group_id),
    cycle_id            UUID NOT NULL REFERENCES cycles(cycle_id),
    witness_mode        VARCHAR(20) NOT NULL DEFAULT 'ALL_MEMBERS',
    status              VARCHAR(30) NOT NULL DEFAULT 'CREATED',
    countdown_duration_minutes INTEGER NOT NULL DEFAULT 10,
    countdown_started_at TIMESTAMPTZ,
    countdown_ends_at   TIMESTAMPTZ,
    stream_started_at   TIMESTAMPTZ,
    stream_ended_at     TIMESTAMPTZ,
    recording_url       TEXT,
    recording_archived  BOOLEAN NOT NULL DEFAULT false,
    recording_archived_at TIMESTAMPTZ,
    attendance_count    INTEGER DEFAULT 0,
    min_attendance_met  BOOLEAN,
    created_by          UUID NOT NULL REFERENCES users(user_id),
    closed_by           UUID REFERENCES users(user_id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_witness_group ON witness_sessions(group_id);
CREATE INDEX idx_witness_status ON witness_sessions(status);

-- ────────────────────────────────────────────
-- WITNESS INVITATIONS
-- ────────────────────────────────────────────
CREATE TABLE witness_invitations (
    invitation_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id          UUID NOT NULL REFERENCES witness_sessions(session_id),
    user_id             UUID NOT NULL REFERENCES users(user_id),
    invitation_type     VARCHAR(20) NOT NULL DEFAULT 'AUTO',
    sent_at             TIMESTAMPTZ,
    delivery_status     VARCHAR(20) DEFAULT 'PENDING',
    joined_at           TIMESTAMPTZ,
    left_at             TIMESTAMPTZ,
    join_method         VARCHAR(20),
    UNIQUE(session_id, user_id)
);

CREATE INDEX idx_witness_inv_session ON witness_invitations(session_id);

-- ────────────────────────────────────────────
-- WITNESS SESSION EVENTS (Granular audit)
-- ────────────────────────────────────────────
CREATE TABLE witness_session_events (
    event_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id          UUID NOT NULL REFERENCES witness_sessions(session_id),
    event_type          VARCHAR(60) NOT NULL,
    performed_by        UUID REFERENCES users(user_id),
    event_payload       JSONB,
    event_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_witness_events_session ON witness_session_events(session_id);

-- Enable RLS
ALTER TABLE witness_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE witness_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE witness_session_events ENABLE ROW LEVEL SECURITY;