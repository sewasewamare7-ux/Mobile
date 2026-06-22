-- Rules, Config, and Audit Tables

-- ────────────────────────────────────────────
-- CONFIG PARAMETERS
-- ────────────────────────────────────────────
CREATE TABLE config_parameters (
    param_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    param_key           VARCHAR(150) UNIQUE NOT NULL,
    param_value         TEXT NOT NULL,
    param_type          VARCHAR(20) NOT NULL,
    formula_reference   VARCHAR(30),
    editable_roles      TEXT[],
    min_value           TEXT,
    max_value           TEXT,
    allowed_values      TEXT[],
    phase_scope         SMALLINT[],
    version             VARCHAR(20) NOT NULL DEFAULT '1.0.0',
    approved_by         UUID REFERENCES users(user_id),
    approved_at         TIMESTAMPTZ,
    effective_date      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_config_key ON config_parameters(param_key);

-- ────────────────────────────────────────────
-- RULES
-- ────────────────────────────────────────────
CREATE TABLE rules (
    rule_id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_name           VARCHAR(200) NOT NULL,
    rule_category       VARCHAR(60) NOT NULL,
    version             VARCHAR(20) NOT NULL,
    status              VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
    description         TEXT NOT NULL,
    authored_by         UUID NOT NULL REFERENCES users(user_id),
    approved_by         UUID REFERENCES users(user_id),
    effective_date      TIMESTAMPTZ,
    rollback_version_id UUID REFERENCES rules(rule_id),
    phase_scope         SMALLINT[] NOT NULL,
    parameter_keys      TEXT[],
    change_reason       TEXT,
    is_emergency_change BOOLEAN NOT NULL DEFAULT false,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_rules_category ON rules(rule_category);
CREATE INDEX idx_rules_status ON rules(status);

-- ────────────────────────────────────────────
-- AUDIT EVENTS (Immutable)
-- ────────────────────────────────────────────
CREATE TABLE audit_events (
    audit_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type          VARCHAR(100) NOT NULL,
    entity_type         VARCHAR(60),
    entity_id           UUID,
    performed_by        UUID REFERENCES users(user_id),
    source_channel      VARCHAR(20),
    ip_address          INET,
    event_payload       JSONB,
    previous_state      JSONB,
    new_state           JSONB,
    event_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Audit events table is INSERT-ONLY
CREATE RULE audit_events_no_update AS ON UPDATE TO audit_events DO INSTEAD NOTHING;
CREATE RULE audit_events_no_delete AS ON DELETE TO audit_events DO INSTEAD NOTHING;

CREATE INDEX idx_audit_entity ON audit_events(entity_type, entity_id);
CREATE INDEX idx_audit_performed_by ON audit_events(performed_by);
CREATE INDEX idx_audit_event_at ON audit_events(event_at);

-- Enable RLS
ALTER TABLE config_parameters ENABLE ROW LEVEL SECURITY;
ALTER TABLE rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events ENABLE ROW LEVEL SECURITY;