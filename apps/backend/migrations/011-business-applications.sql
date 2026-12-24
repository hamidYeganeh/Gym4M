CREATE TABLE IF NOT EXISTS business_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_name text NOT NULL,
  business_name text NOT NULL,
  phone text NOT NULL,
  city text NOT NULL,
  description text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewer uuid REFERENCES auth_users(id)
);
CREATE INDEX IF NOT EXISTS business_applications_queue ON business_applications (reviewed_at,created_at DESC);
