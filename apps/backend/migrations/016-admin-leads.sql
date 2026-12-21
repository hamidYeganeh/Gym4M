CREATE TABLE admin_leads (
id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner uuid NOT NULL REFERENCES auth_users,
version int NOT NULL DEFAULT 1, details jsonb NOT NULL, history jsonb NOT NULL DEFAULT '[]', updated timestamptz NOT NULL DEFAULT now());
CREATE INDEX admin_leads_owner ON admin_leads(owner,updated DESC);
