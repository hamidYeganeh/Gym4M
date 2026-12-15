BEGIN;
ALTER TABLE club_bookings
 ADD COLUMN ticket uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
 ADD COLUMN admitted_at timestamptz,
 ADD COLUMN admitted_by uuid REFERENCES auth_users,
 ADD COLUMN desk_agent uuid REFERENCES auth_users,
 ADD CONSTRAINT attended_active CHECK(admitted_at IS NULL OR NOT cancelled);
ALTER TABLE club_managers ADD COLUMN reception_only boolean NOT NULL DEFAULT false;
ALTER TABLE saman_payments
 ADD COLUMN fee bigint NOT NULL DEFAULT 0 CHECK(fee BETWEEN 0 AND amount),
 ADD COLUMN requested_at timestamptz;
CREATE TABLE club_alerts(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL REFERENCES auth_users,message text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX club_alert_recipient ON club_alerts(user_id,created_at DESC);
COMMIT;
