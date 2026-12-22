CREATE TABLE items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES users(id),
    category_id UUID NOT NULL REFERENCES categories(id),
    title VARCHAR(150) NOT NULL,
    description TEXT,
    condition VARCHAR(20) NOT NULL
        CHECK (condition IN ('NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'FOR_PARTS')),
    city VARCHAR(100) NOT NULL,
    wants TEXT,
    value_min NUMERIC(12, 2),
    value_max NUMERIC(12, 2),
    attributes JSONB NOT NULL DEFAULT '{}',
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT'
        CHECK (status IN (
            'DRAFT', 'PENDING_MODERATION', 'ACTIVE',
            'RESERVED', 'UNAVAILABLE', 'EXCHANGED',
            'REJECTED', 'REMOVED', 'ARCHIVED'
        )),
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE item_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    from_status VARCHAR(30),
    to_status VARCHAR(30) NOT NULL
        CHECK (to_status IN (
            'DRAFT', 'PENDING_MODERATION', 'ACTIVE',
            'RESERVED', 'UNAVAILABLE', 'EXCHANGED',
            'REJECTED', 'REMOVED', 'ARCHIVED'
        )),
    changed_by UUID REFERENCES users(id),
    reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
