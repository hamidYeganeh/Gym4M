CREATE TABLE crm_contacts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), club uuid NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
 member uuid REFERENCES auth_users(id) ON DELETE CASCADE, name text, phone text,
 stage text NOT NULL CHECK(stage IN ('lead','contacted','trial','member','lost')),
 due date, updated timestamptz NOT NULL DEFAULT now(),
 CHECK ((member IS NOT NULL AND name IS NULL AND phone IS NULL) OR (member IS NULL AND name IS NOT NULL AND phone IS NOT NULL)),
 UNIQUE(club,member), UNIQUE(club,phone)
);
CREATE TABLE crm_history (
 id bigserial PRIMARY KEY, contact uuid NOT NULL REFERENCES crm_contacts(id) ON DELETE CASCADE,
 actor uuid REFERENCES auth_users(id) ON DELETE SET NULL, stage text NOT NULL, note text NOT NULL, due date, created timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON crm_history(contact,created);
CREATE TABLE club_ads (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), club uuid NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
 title text NOT NULL, copy text NOT NULL, starts timestamptz NOT NULL, ends timestamptz NOT NULL CHECK (ends>starts),
 state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','approved','paused','rejected')),
 reason text, reviewer uuid REFERENCES auth_users(id) ON DELETE SET NULL, created timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON club_ads(club,state);
CREATE TABLE ad_reach (
 ad uuid REFERENCES club_ads(id) ON DELETE CASCADE, viewer uuid REFERENCES auth_users(id) ON DELETE CASCADE,
 day date DEFAULT (now() AT TIME ZONE 'Asia/Tehran')::date, clicked boolean NOT NULL, PRIMARY KEY(ad,viewer,day)
);
