ALTER TABLE payment_attempts
DROP CONSTRAINT payment_attempts_notification_status_check;

ALTER TABLE payment_attempts
ADD CONSTRAINT payment_attempts_notification_status_check
CHECK (
    notification_status IN (
        'pending', 'sending', 'sent', 'failed', 'unknown'
    )
);