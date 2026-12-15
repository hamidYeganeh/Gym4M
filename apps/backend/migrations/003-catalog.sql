BEGIN;
CREATE TABLE catalog (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 kind text NOT NULL, title text NOT NULL, aliases text[] NOT NULL,
 icon text NOT NULL, position int NOT NULL, active boolean NOT NULL,
 parents uuid[] NOT NULL, attributes jsonb NOT NULL,
 version int NOT NULL DEFAULT 1,
 UNIQUE(kind,parents,title)
);
CREATE INDEX catalog_parents ON catalog USING gin(parents);
CREATE TABLE catalog_versions(
 id uuid REFERENCES catalog, version int, snapshot jsonb NOT NULL,
 actor uuid NOT NULL REFERENCES auth_users, changed timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(id,version)
);
COMMIT;
