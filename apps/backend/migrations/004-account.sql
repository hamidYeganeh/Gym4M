BEGIN;
ALTER TABLE auth_users ALTER COLUMN birthdate DROP NOT NULL, ADD COLUMN city text NOT NULL DEFAULT '';
ALTER TABLE auth_challenges ADD COLUMN signup_phone text;
ALTER TABLE auth_sessions ADD COLUMN device text NOT NULL DEFAULT '', ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();
CREATE TABLE phone_changes (
 id uuid PRIMARY KEY,user_id uuid NOT NULL UNIQUE REFERENCES auth_users,
 old_phone text NOT NULL,new_phone text NOT NULL,digest text NOT NULL,
 attempts int NOT NULL DEFAULT 0,expires_at timestamptz NOT NULL
);
CREATE TABLE account_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL REFERENCES auth_users,
 kind text NOT NULL CHECK(kind IN ('export','correct','delete')),
 details text NOT NULL,status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','completed','rejected')),
 response text,created_at timestamptz NOT NULL DEFAULT now(),reviewer uuid REFERENCES auth_users
);
CREATE UNIQUE INDEX account_pending ON account_requests(user_id,kind) WHERE status='pending';
COMMIT;
