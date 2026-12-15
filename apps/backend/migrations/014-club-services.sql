BEGIN;
CREATE TABLE club_terms(
 club uuid PRIMARY KEY REFERENCES clubs, commission int CHECK(commission BETWEEN 0 AND 10000),
 contract text NOT NULL DEFAULT '', cutoff int NOT NULL DEFAULT 0 CHECK(cutoff BETWEEN 0 AND 10080),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE club_coaches(club uuid REFERENCES clubs,coach uuid REFERENCES auth_users,PRIMARY KEY(club,coach));
ALTER TABLE club_slots ADD COLUMN coach uuid REFERENCES auth_users;
CREATE TABLE coaching_plans(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),club uuid NOT NULL REFERENCES clubs, coach uuid NOT NULL REFERENCES auth_users,
 athlete uuid NOT NULL REFERENCES auth_users, body text NOT NULL, created_at timestamptz DEFAULT now()
);
CREATE TABLE club_memberships(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),club uuid NOT NULL REFERENCES clubs,member uuid NOT NULL REFERENCES auth_users,
 label text NOT NULL,expires timestamptz NOT NULL,remaining int CHECK(remaining>=0), created_at timestamptz DEFAULT now()
);
CREATE TABLE club_promotions(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),club uuid REFERENCES clubs,code text UNIQUE NOT NULL,
 percent int NOT NULL CHECK(percent BETWEEN 1 AND 99), expires timestamptz NOT NULL,active boolean DEFAULT true
);
CREATE TABLE club_reviews(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), club uuid NOT NULL REFERENCES clubs, author uuid NOT NULL REFERENCES auth_users,
 stars int NOT NULL CHECK(stars BETWEEN 1 AND 5), body text NOT NULL, reply text, hidden boolean NOT NULL DEFAULT false,
 created_at timestamptz DEFAULT now(), UNIQUE(club,author)
);
CREATE TABLE service_cases(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),author uuid NOT NULL REFERENCES auth_users, business boolean NOT NULL,
 kind text NOT NULL,body text NOT NULL,reply text,closed boolean DEFAULT false,created_at timestamptz DEFAULT now()
);
CREATE TABLE service_banners(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),title text NOT NULL,body text NOT NULL,active boolean DEFAULT true,created_at timestamptz DEFAULT now());
CREATE TABLE club_closures(club uuid REFERENCES clubs,day date,PRIMARY KEY(club,day));
ALTER TABLE club_bookings ADD COLUMN payable int CHECK(payable>=0),ADD COLUMN membership uuid REFERENCES club_memberships,
 ADD COLUMN promotion uuid REFERENCES club_promotions,ADD COLUMN cutoff int NOT NULL DEFAULT 0,ADD COLUMN wallet_paid boolean NOT NULL DEFAULT false;
CREATE TABLE wallet_entries(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),owner uuid NOT NULL REFERENCES auth_users,
 amount int NOT NULL CHECK(amount<>0),booking uuid REFERENCES club_bookings,receipt text UNIQUE,
 actor uuid REFERENCES auth_users,created_at timestamptz DEFAULT now(), UNIQUE(booking,amount)
);
CREATE INDEX wallet_history ON wallet_entries(owner,created_at DESC);
ALTER TABLE saman_payments ADD COLUMN channel text NOT NULL DEFAULT 'bank';
CREATE FUNCTION restore_booking_credit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.cancelled AND NOT OLD.cancelled THEN
   UPDATE club_memberships SET remaining=remaining+1 WHERE id=NEW.membership AND remaining IS NOT NULL;
   IF NEW.wallet_paid THEN
     INSERT INTO wallet_entries(owner,amount,booking) VALUES(NEW.user_id,NEW.payable,NEW.id);
     UPDATE saman_payments SET state='refunded',updated_at=now() WHERE booking=NEW.id AND channel='wallet' AND state IN('paid','refund_due');
   END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER restore_booking_credit AFTER UPDATE OF cancelled ON club_bookings FOR EACH ROW EXECUTE FUNCTION restore_booking_credit();
CREATE FUNCTION check_club_closure() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF EXISTS(SELECT 1 FROM club_closures WHERE club=NEW.club AND day=(NEW.starts AT TIME ZONE 'Asia/Tehran')::date)
 THEN RAISE EXCEPTION 'Closed day' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER closed_slot BEFORE INSERT OR UPDATE OF starts ON club_slots FOR EACH ROW EXECUTE FUNCTION check_club_closure();
UPDATE admin_profiles SET permissions=array_append(permissions,'community') WHERE name IN('admin','support','finance','content','moderator');
CREATE TABLE community_grants(staff uuid PRIMARY KEY REFERENCES auth_users,scopes text[] NOT NULL);
ALTER TABLE club_bookings ADD COLUMN reminded_at timestamptz;
CREATE INDEX upcoming_slots ON club_slots(starts) WHERE NOT cancelled;
CREATE INDEX service_inbox ON service_cases(author,business,created_at DESC);
CREATE INDEX member_active ON club_memberships(member,club,expires);
CREATE INDEX athlete_plans ON coaching_plans(athlete,created_at DESC);
CREATE UNIQUE INDEX unique_provider_token ON saman_payments(channel,token) WHERE token IS NOT NULL AND channel IN ('zarinpal','zarinpal-test');
ALTER TABLE saman_payments ADD COLUMN refund_session text UNIQUE,ADD COLUMN refund_code text UNIQUE;
CREATE FUNCTION clear_community_grants() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.admin_profile IS DISTINCT FROM OLD.admin_profile OR NOT ('admin'=ANY(NEW.roles)) THEN
 DELETE FROM community_grants WHERE staff=NEW.id;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER reset_service_scopes AFTER UPDATE OF roles,admin_profile ON auth_users FOR EACH ROW EXECUTE FUNCTION clear_community_grants();
COMMIT;
