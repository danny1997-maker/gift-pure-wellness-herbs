CREATE TABLE notification_attempts(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_attempt_id UUID NOT NULL REFERENCES payment_attempts(id),
    attempt_number INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(
        status IN(
            'pending', 'sending', 'sent', 'failed'
        )
    ),
    telegram_message_id BIGINT,
    error_message TEXT,
    telegram_response JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    processing_started_at TIMESTAMPTZ,
    last_heartbeat_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (payment_attempt_id, attempt_number)
    
)