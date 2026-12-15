BEGIN;
ALTER TABLE club_alerts ADD COLUMN business boolean NOT NULL DEFAULT false;
CREATE INDEX club_alert_inbox ON club_alerts(user_id,business,created_at DESC);
COMMIT;
