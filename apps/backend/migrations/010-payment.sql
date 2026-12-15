BEGIN;
ALTER TABLE club_bookings ADD COLUMN hold_until timestamptz;
CREATE VIEW current_bookings AS SELECT * FROM club_bookings WHERE NOT cancelled AND (hold_until IS NULL OR hold_until>now());
CREATE TABLE saman_payments(
 order_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 booking uuid UNIQUE NOT NULL REFERENCES club_bookings,
 amount bigint NOT NULL CHECK(amount>0),
 callback_id uuid UNIQUE DEFAULT gen_random_uuid() NOT NULL,
 token text,
 reference text UNIQUE,
 state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','paid','review','settled','refund_due','refunded')),
 verified_at timestamptz,updated_at timestamptz NOT NULL DEFAULT now(),
 processed_by uuid REFERENCES auth_users, receipt text
);
CREATE FUNCTION mark_refund() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
 IF NEW.cancelled AND NOT OLD.cancelled THEN
 UPDATE saman_payments SET state='refund_due',updated_at=now() WHERE booking=NEW.id AND state='paid';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER booking_refund AFTER UPDATE OF cancelled ON club_bookings FOR EACH ROW EXECUTE FUNCTION mark_refund();
CREATE VIEW booking_status AS SELECT b.id,b.slot,b.user_id,b.created_at,b.hold_until,
 (b.cancelled OR coalesce(b.hold_until<=now(),false)) AS cancelled,
 CASE WHEN p.state IS NOT NULL AND p.state<>'pending' THEN p.state
 WHEN b.cancelled THEN 'cancelled' WHEN b.hold_until<=now() THEN 'expired'
 WHEN b.hold_until IS NOT NULL THEN 'pending'
 WHEN s.price=0 THEN 'free' ELSE 'legacy' END AS payment
 FROM club_bookings b JOIN club_slots s ON s.id=b.slot LEFT JOIN saman_payments p ON p.booking=b.id;
COMMIT;
