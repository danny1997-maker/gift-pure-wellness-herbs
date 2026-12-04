CREATE TABLE payment_attempts(
    initialization_status TEXT NOT NULL DEFAULT 'pending' CHECK(
        initialization_status IN(
            'pending', 'success', 'failed', 'unknown'
        )
    ),
    status TEXT NOT NULL DEFAULT 'pending' CHECK(
        status IN(
            'pending', 'success', 'failed', 'abandoned', 'unknown'
        )
    ),
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL 
    REFERENCES orders(id) 
    ON DELETE RESTRICT,
    reference TEXT UNIQUE,
    amount BIGINT NOT NULL CHECK (amount > 0),
    currency TEXT NOT NULL DEFAULT 'NGN' 
    CHECK (currency = 'NGN'),
    authorization_url TEXT,
    failure_reason TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    gateway_response JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payment_attempts_order_id 
ON payment_attempts(order_id);

CREATE INDEX idx_payment_attempts_pending
ON payment_attempts(created_at)
WHERE status = 'pending';