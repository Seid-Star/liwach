
-- ============================================
-- Migration: 031_reports.sql
-- Owner: Ibrahim
-- Purpose: Blocking, reporting, moderation,
--          and audit logging
-- ============================================


-- 1. Blocks
-- Users can block other users.

CREATE TABLE IF NOT EXISTS blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    blocker_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    blocked_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_blocks_different_users
        CHECK (blocker_id <> blocked_id),

    CONSTRAINT uq_blocks_pair
        UNIQUE (blocker_id, blocked_id)
);

CREATE INDEX IF NOT EXISTS idx_blocks_blocked
ON blocks(blocked_id);


-- 2. Reports
-- Users can report inappropriate users or items.

CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    reporter_id UUID NOT NULL
        REFERENCES users(id) ON DELETE RESTRICT,

    reported_user_id UUID
        REFERENCES users(id) ON DELETE RESTRICT,

    item_id UUID
        REFERENCES items(id) ON DELETE RESTRICT,

    reason VARCHAR(100) NOT NULL,
    description TEXT,

    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_reports_target
        CHECK (
            (reported_user_id IS NOT NULL AND item_id IS NULL)
            OR
            (reported_user_id IS NULL AND item_id IS NOT NULL)
        ),

    CONSTRAINT chk_reports_not_self
        CHECK (
            reported_user_id IS NULL
            OR reporter_id <> reported_user_id
        ),

    CONSTRAINT chk_reports_status
        CHECK (
            status IN (
                'PENDING',
                'UNDER_REVIEW',
                'RESOLVED',
                'DISMISSED'
            )
        )
);

CREATE INDEX IF NOT EXISTS idx_reports_reporter
ON reports(reporter_id);

CREATE INDEX IF NOT EXISTS idx_reports_status
ON reports(status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_reports_reported_user
ON reports(reported_user_id)
WHERE reported_user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_reports_item
ON reports(item_id)
WHERE item_id IS NOT NULL;


-- 3. Moderation Cases
-- Moderators investigate submitted reports.

CREATE TABLE IF NOT EXISTS moderation_cases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    report_id UUID NOT NULL UNIQUE
        REFERENCES reports(id) ON DELETE RESTRICT,

    assigned_to UUID
        REFERENCES users(id) ON DELETE SET NULL,

    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',

    resolution TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_moderation_status
        CHECK (
            status IN (
                'OPEN',
                'IN_PROGRESS',
                'RESOLVED',
                'DISMISSED'
            )
        )
);

CREATE INDEX IF NOT EXISTS idx_moderation_assigned
ON moderation_cases(assigned_to);

CREATE INDEX IF NOT EXISTS idx_moderation_status
ON moderation_cases(status);


-- 4. Audit Logs
-- Records important system and user activities.

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID
        REFERENCES users(id) ON DELETE SET NULL,

    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID,

    details JSONB,

    ip_address INET,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user
ON audit_logs(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_entity
ON audit_logs(entity_type, entity_id);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created
ON audit_logs(created_at DESC);


-- ============================================
-- End of migration 031
-- ============================================
