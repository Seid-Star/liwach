
-- ============================================
-- Migration: 030_notifications.sql
-- Owner: Ibrahim
-- Purpose: Notifications and user preferences
-- ============================================

-- 1. Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    type VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,

    -- Polymorphic reference to swaps, exchanges,
    -- messages, reports, or other related objects.
    ref_type VARCHAR(50),
    ref_id UUID,

    -- NULL means the notification has not been read.
    read_at TIMESTAMPTZ DEFAULT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Efficiently retrieve a user's newest notifications.
CREATE INDEX IF NOT EXISTS idx_notifications_user_created
ON notifications(user_id, created_at DESC);

-- Efficiently retrieve unread notifications.
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
ON notifications(user_id, created_at DESC)
WHERE read_at IS NULL;

-- Retrieve notifications associated with an object.
CREATE INDEX IF NOT EXISTS idx_notifications_reference
ON notifications(ref_type, ref_id)
WHERE ref_id IS NOT NULL;


-- 2. Notification Preferences
CREATE TABLE IF NOT EXISTS notification_preferences (
    user_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    type VARCHAR(100) NOT NULL,

    in_app BOOLEAN NOT NULL DEFAULT TRUE,
    email BOOLEAN NOT NULL DEFAULT FALSE,
    push BOOLEAN NOT NULL DEFAULT FALSE,

    PRIMARY KEY (user_id, type)
);

-- ============================================
-- End of migration 030
-- ============================================
