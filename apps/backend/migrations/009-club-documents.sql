BEGIN;
CREATE TABLE club_documents(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 uploader uuid NOT NULL REFERENCES auth_users,
 club uuid REFERENCES clubs,
 content bytea NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX club_documents_club ON club_documents(club);
COMMIT;
