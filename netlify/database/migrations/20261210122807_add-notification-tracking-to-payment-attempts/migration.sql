ALTER TABLE payment_attempts
 ADD COLUMN  notification_status TEXT 
 NOT NULL DEFAULT 'pending' 
 CHECK(
    notification_status IN(
      'pending', 'sending', 'sent', 'failed'
    )  
);

ALTER TABLE payment_attempts
ADD COLUMN notification_sent_at TIMESTAMPTZ

