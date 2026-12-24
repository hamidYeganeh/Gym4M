CREATE TABLE workout_sessions(
 plan uuid REFERENCES coaching_plans(id), training_day date NOT NULL,
 revision integer NOT NULL, entries jsonb NOT NULL, finished boolean NOT NULL,
 PRIMARY KEY(plan,training_day)
);