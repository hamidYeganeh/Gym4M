BEGIN;
ALTER TABLE auth_users ADD COLUMN blocked boolean NOT NULL DEFAULT false, ADD COLUMN admin_profile text NOT NULL DEFAULT 'admin';
CREATE TABLE admin_profiles(name text PRIMARY KEY,permissions text[] NOT NULL);
INSERT INTO admin_profiles VALUES ('super',ARRAY['*']),('admin',ARRAY['users','catalog','resources','media','account-requests','overview']),('support',ARRAY['users.read','account-requests','overview']),('finance',ARRAY['overview']),('resources',ARRAY['resources','catalog','media','overview']),('content',ARRAY['media','resources.read','overview']),('moderator',ARRAY['users','overview']),('viewer',ARRAY['users.read','resources.read','catalog.read','media.read','overview']);
ALTER TABLE auth_users ADD FOREIGN KEY(admin_profile) REFERENCES admin_profiles;
UPDATE auth_users SET admin_profile='super' WHERE id=(SELECT id FROM auth_users WHERE 'admin'=ANY(roles) ORDER BY id LIMIT 1) AND (SELECT count(*) FROM auth_users WHERE 'admin'=ANY(roles))=1;
CREATE TABLE activity(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,actor uuid REFERENCES auth_users,subject uuid REFERENCES auth_users,action text,details jsonb,created_at timestamptz DEFAULT now());
CREATE TABLE platform_settings(id int PRIMARY KEY CHECK(id=1),site_name text NOT NULL,support_email text NOT NULL);
INSERT INTO platform_settings VALUES(1,'Gym4Me','');
CREATE FUNCTION log_login() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
INSERT INTO activity(actor,action,details) VALUES(NEW.user_id,'login',jsonb_build_object('portal',NEW.audience,'device',NEW.device)); RETURN NEW; END $$;
CREATE TRIGGER session_audit AFTER INSERT ON auth_sessions FOR EACH ROW EXECUTE FUNCTION log_login();
COMMIT;
