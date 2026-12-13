BEGIN;

CREATE TABLE auth_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_number text NOT NULL UNIQUE CHECK (phone_number ~ '^\+989[0-9]{9}$'),
  firstname text NOT NULL,
  lastname text NOT NULL,
  birthdate date NOT NULL,
  roles text[] NOT NULL CHECK (
    roles <@ ARRAY['user', 'admin', 'business', 'coach']
    AND cardinality(roles) =
      ('user' = ANY(roles))::int +
      ('admin' = ANY(roles))::int +
      ('business' = ANY(roles))::int +
      ('coach' = ANY(roles))::int
  ),
  password_hash text
);

CREATE TABLE auth_challenges (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES auth_users(id) ON DELETE CASCADE,
  audience text NOT NULL CHECK (audience IN ('admin', 'business')),
  purpose text NOT NULL CHECK (purpose IN ('sign-in', 'reset')),
  digest text NOT NULL,
  expires_at timestamptz NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  used_at timestamptz
);

CREATE INDEX auth_challenges_user_idx ON auth_challenges (user_id, audience, purpose);

CREATE TABLE auth_sessions (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  audience text NOT NULL CHECK (audience IN ('admin', 'business')),
  scope text NOT NULL CHECK (scope IN ('full', 'setup')),
  expires_at timestamptz NOT NULL
);

CREATE INDEX auth_sessions_user_idx ON auth_sessions (user_id);

CREATE TABLE auth_rate_events (
  key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

CREATE INDEX auth_rate_events_key_idx ON auth_rate_events (key, created_at);

COMMIT;
