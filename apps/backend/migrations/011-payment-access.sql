BEGIN;
UPDATE admin_profiles SET permissions=permissions||ARRAY['payments'] WHERE name='finance';
UPDATE admin_profiles SET permissions=permissions||ARRAY['payments.read'] WHERE name='admin';
COMMIT;
