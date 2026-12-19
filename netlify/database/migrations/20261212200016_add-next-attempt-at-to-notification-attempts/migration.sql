ALTER TABLE notification_attempts
ADD COLUMN next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT NOW()