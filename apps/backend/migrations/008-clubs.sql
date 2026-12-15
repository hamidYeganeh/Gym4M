BEGIN;
ALTER TABLE auth_users ADD COLUMN deleted_at timestamptz,ADD COLUMN prior_blocked boolean DEFAULT false, ADD CHECK(deleted_at IS NULL OR blocked);
UPDATE admin_profiles SET permissions=permissions||ARRAY['businesses','users.create','users.edit','users.block','users.delete','users.restore'] WHERE name='admin';
UPDATE admin_profiles SET permissions=permissions||ARRAY['businesses.read','users.edit','users.block'] WHERE name='moderator';
UPDATE admin_profiles SET permissions=permissions||ARRAY['businesses.read'] WHERE name IN ('viewer','support');
CREATE TABLE clubs(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),owner uuid NOT NULL REFERENCES auth_users,
 profile jsonb NOT NULL,status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','pending','active','revision','rejected','suspended','trash')),
 version integer NOT NULL DEFAULT 1,updated_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX clubs_owner ON clubs(owner);
CREATE TABLE club_managers(club uuid REFERENCES clubs,user_id uuid REFERENCES auth_users,PRIMARY KEY(club,user_id));
CREATE TABLE club_events(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,club uuid REFERENCES clubs,actor uuid REFERENCES auth_users,action text NOT NULL,reason text NOT NULL,created_at timestamptz DEFAULT now());
CREATE TABLE club_slots(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),club uuid NOT NULL REFERENCES clubs,starts timestamptz NOT NULL,ends timestamptz NOT NULL,capacity int NOT NULL CHECK(capacity>0),price int NOT NULL CHECK(price>=0),cancelled boolean NOT NULL DEFAULT false,CHECK(ends>starts));
CREATE INDEX club_slots_time ON club_slots(club,starts);
CREATE TABLE club_bookings(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),slot uuid NOT NULL REFERENCES club_slots,user_id uuid NOT NULL REFERENCES auth_users,created_at timestamptz NOT NULL DEFAULT now(),cancelled boolean NOT NULL DEFAULT false);
CREATE UNIQUE INDEX one_booking ON club_bookings(slot,user_id) WHERE NOT cancelled;
COMMIT;
