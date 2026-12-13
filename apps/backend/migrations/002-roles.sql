BEGIN;
ALTER TABLE auth_users ADD COLUMN username text UNIQUE CHECK(username ~ '^[a-z][a-z0-9._-]{2,63}$');
ALTER TABLE auth_sessions DROP CONSTRAINT auth_sessions_audience_check,
 ADD CHECK(audience IN ('admin','business','user'));
ALTER TABLE auth_challenges DROP CONSTRAINT auth_challenges_audience_check,
 ADD CHECK(audience IN ('admin','business','user'));

CREATE TABLE role_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth_users,
 role text NOT NULL CHECK(role IN ('business','coach')),
 name text NOT NULL, phone_number text NOT NULL, description text NOT NULL,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','rejected')),
 submitted_at timestamptz NOT NULL DEFAULT now(),
 reviewer uuid REFERENCES auth_users, decided_at timestamptz, reason text,
 CHECK ((status='rejected') = (reason IS NOT NULL))
);
CREATE UNIQUE INDEX one_pending ON role_requests(user_id,role) WHERE status='pending';
CREATE INDEX review_queue ON role_requests(status,submitted_at DESC);
CREATE TABLE account_notifications (
 id uuid PRIMARY KEY REFERENCES role_requests,
 user_id uuid NOT NULL REFERENCES auth_users,
 message text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX account_inbox ON account_notifications(user_id,created_at DESC);
CREATE TABLE notification_deliveries (
 id uuid REFERENCES account_notifications, channel text CHECK(channel IN ('sms','push')),
 attempts int NOT NULL DEFAULT 0, next_attempt timestamptz NOT NULL DEFAULT now(),
 delivered_at timestamptz, PRIMARY KEY(id,channel)
);
COMMIT;
