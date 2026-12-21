BEGIN;
ALTER TABLE auth_users ADD COLUMN city_resource uuid REFERENCES resources(id) ON DELETE SET NULL;
UPDATE auth_users u SET city_resource=m.id FROM (SELECT name,(array_agg(id))[1] id FROM resources WHERE kind='locations/city' AND owner IS NULL AND active AND deleted_at IS NULL GROUP BY name HAVING count(*)=1)m WHERE u.city=m.name;
CREATE FUNCTION sync_resource_city() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_TABLE_NAME='resources' THEN
 UPDATE auth_users SET city=NEW.name WHERE city_resource=NEW.id;
 ELSIF NEW.city_resource IS NOT NULL AND NEW.city IS DISTINCT FROM OLD.city AND NEW.city_resource IS NOT DISTINCT FROM OLD.city_resource AND NOT EXISTS(SELECT FROM resources WHERE id=NEW.city_resource AND name=NEW.city) THEN
 NEW.city_resource=NULL;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER city_name_change AFTER UPDATE OF name ON resources FOR EACH ROW WHEN(NEW.kind='locations/city' AND OLD.name IS DISTINCT FROM NEW.name) EXECUTE FUNCTION sync_resource_city();
CREATE TRIGGER user_city_change BEFORE UPDATE OF city ON auth_users FOR EACH ROW EXECUTE FUNCTION sync_resource_city();
ALTER TABLE club_reviews ADD COLUMN status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),ADD COLUMN moderator uuid REFERENCES auth_users, ADD COLUMN reviewed_at timestamptz;
UPDATE club_reviews SET status=CASE WHEN hidden THEN 'rejected' ELSE 'approved' END;
ALTER TABLE club_promotions ADD COLUMN deleted_at timestamptz;
CREATE INDEX promotion_usage ON club_bookings(promotion) WHERE promotion IS NOT NULL;
COMMIT;
