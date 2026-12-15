BEGIN;
ALTER TABLE auth_users
 ADD COLUMN email text NOT NULL DEFAULT '',
 ADD COLUMN country text NOT NULL DEFAULT '',
 ADD COLUMN address text NOT NULL DEFAULT '',
 ADD COLUMN postal_code text NOT NULL DEFAULT '',
 ADD COLUMN tags text[] NOT NULL DEFAULT '{}',
 ADD COLUMN avatar_id uuid REFERENCES media_objects ON DELETE SET NULL;
CREATE INDEX activity_subject_date ON activity(subject,created_at DESC);
CREATE INDEX activity_actor_date ON activity(actor,created_at DESC);
COMMIT;
