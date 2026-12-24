BEGIN;
ALTER TABLE role_requests ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE account_notifications ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE business_applications ADD COLUMN role_id uuid REFERENCES role_requests;
CREATE TABLE role_receipts(
 id uuid PRIMARY KEY REFERENCES role_requests,
 attempts int NOT NULL DEFAULT 0,
 next_attempt timestamptz NOT NULL DEFAULT now(),
 delivered_at timestamptz
);
CREATE FUNCTION link_business_request() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('application:'||NEW.phone,0));
 SELECT id INTO NEW.role_id FROM role_requests WHERE phone_number=NEW.phone AND role='business' AND status='pending' LIMIT 1;
 IF NEW.role_id IS NULL THEN
 INSERT INTO role_requests(user_id,role,name,phone_number,description,submitted_at)
 VALUES((SELECT id FROM auth_users WHERE phone_number=NEW.phone AND deleted_at IS NULL),'business',NEW.owner_name,NEW.phone,concat_ws(E'\n',NEW.business_name,NEW.city,NEW.description),NEW.created_at)
 RETURNING id INTO NEW.role_id;
 IF TG_OP='INSERT' THEN INSERT INTO role_receipts(id) VALUES(NEW.role_id); END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER business_request BEFORE INSERT OR UPDATE OF role_id ON business_applications
 FOR EACH ROW WHEN (NEW.role_id IS NULL AND NEW.reviewed_at IS NULL) EXECUTE FUNCTION link_business_request();
UPDATE business_applications SET role_id=NULL WHERE reviewed_at IS NULL;
COMMIT;