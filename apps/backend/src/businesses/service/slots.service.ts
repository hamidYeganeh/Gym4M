import { z } from 'zod';
import { quote } from './quote.js';
import { deskAction } from './reception.js';
import { reception } from '../dto/reception.dto.js';
import { createHash } from 'node:crypto';
import { schedule } from './schedule.js';
import { planSchema } from '../dto/plan.dto.js';
import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/service/database.service.js';
import { parse } from '../../account/dto/account.dto.js';
import { ClubsService } from './clubs.service.js';
import { visible } from './discovery.service.js';
import { slot, type Actor } from '../dto/club.dto.js';
@Injectable()
export class SlotsService {
  constructor(
    private db: DatabaseService,
    private clubs: ClubsService,
  ) {}
  async workout(user: string, plan: string, body?: unknown) {
    return this.db.transaction(async (c) => {
      const access = await c.query(
        `SELECT p.body,(now() AT TIME ZONE 'Asia/Tehran')::date::text AS today FROM coaching_plans p WHERE p.id=$1 AND (p.athlete=$2 OR (p.coach=$2 AND EXISTS(SELECT 1 FROM club_coaches m JOIN auth_users u ON u.id=m.coach WHERE m.coach=p.coach AND m.club=p.club AND 'coach'=ANY(u.roles) AND NOT u.blocked))) FOR UPDATE`,
        [plan, user],
      );
      if (!access.rowCount) throw new NotFoundException();
      const { today, body: description } = access.rows[0];
      const current = (
        await c.query(
          'SELECT revision,entries,finished FROM workout_sessions WHERE plan=$1 AND training_day=$2',
          [plan, today],
        )
      ).rows[0] ?? { revision: 0, entries: [], finished: false };
      if (body === undefined) return { ...current, today, description };
      const data = parse(
        z.strictObject({
          today: z.string(),
          revision: z.int().nonnegative(),
          finished: z.boolean(),
          entries: z
            .array(
              z.strictObject({
                exercise: z.string().trim().min(1).max(100),
                kg: z.number().min(0).max(1000),
                reps: z.int().min(1).max(1000),
              }),
            )
            .min(1)
            .max(200),
        }),
        body,
      );
      if (
        data.today !== today ||
        data.revision !== current.revision ||
        data.entries.length < current.entries.length ||
        (current.finished &&
          (!data.finished || data.entries.length !== current.entries.length))
      )
        throw new ConflictException();
      await c.query(
        'INSERT INTO workout_sessions(plan,training_day,revision,entries,finished) VALUES($1,$2,$3,$4,$5) ON CONFLICT(plan,training_day) DO UPDATE SET revision=excluded.revision,entries=excluded.entries,finished=excluded.finished',
        [
          plan,
          today,
          data.revision + 1,
          JSON.stringify(data.entries),
          data.finished,
        ],
      );
      return { ...data, description, revision: data.revision + 1 };
    });
  }
  reception(a: Actor, id: string, body: unknown) {
    const input = parse(reception, body);
    return this.db.transaction(async (c) => {
      const club = await this.clubs.get(
        a,
        id,
        c,
        input.action === 'admit' || input.action === 'desk',
      );
      const { subject, reason } = await deskAction(c, a, club, input);
      await c.query(
        'INSERT INTO club_events(actor,club,action,reason) VALUES($1,$2,$3,$4)',
        [a.id, id, input.action, reason],
      );
      const labels = {
        desk: 'رزرو حضوری ثبت شد',
        cancel: 'رزرو لغو شد',
        staff: 'دسترسی باشگاه تغییر کرد',
        admit: 'ورود ثبت شد',
      };
      await c.query(
        'INSERT INTO club_alerts(user_id,message,business) VALUES($1,$2,$3)',
        [
          subject,
          club.profile.name + ' • ' + labels[input.action],
          input.action === 'staff',
        ],
      );
      return { id };
    });
  }
  plan(a: Actor, id: string, body: unknown) {
    const p = parse(planSchema, body);
    return this.db.transaction(async (c) => {
      const club = await this.clubs.get(a, id, c);
      if (club.status !== 'active') throw new ConflictException();
      const existing = await c.query(
        "SELECT starts,ends FROM club_slots WHERE club=$1 AND NOT cancelled AND ends>=$2::date-interval '1 day' AND starts<$3::date+interval '2 days'",
        [id, p.from, p.to],
      );
      const closed = await c.query(
        'SELECT day::text FROM club_closures WHERE club=$1',
        [id],
      );
      const result = schedule(
        { ...p, exclude: [...p.exclude, ...closed.rows.map((r) => r.day)] },
        club.profile,
        existing.rows,
        Date.now(),
      );
      const digest = createHash('sha256')
        .update(JSON.stringify([id, club.version, result]))
        .digest('hex');
      if (p.confirm) {
        if (p.confirm !== digest || !result.items.length)
          throw new ConflictException();
        await c.query(
          'INSERT INTO club_slots(club,starts,ends,capacity,price) SELECT $1,starts,ends,capacity,price FROM jsonb_to_recordset($2::jsonb) AS t(starts timestamptz,ends timestamptz,capacity int,price int)',
          [id, JSON.stringify(result.items)],
        );
        await c.query(
          "INSERT INTO club_events(actor,club,action,reason) VALUES($1,$2,'schedule',$3)",
          [a.id, id, String(result.items.length)],
        );
      }
      return { ...result, digest, published: !!p.confirm };
    });
  }
  create(a: Actor, id: string, body: unknown) {
    const v = parse(slot, body);
    return this.db.transaction(async (c) => {
      const club = await this.clubs.get(a, id, c);
      if (
        club.status !== 'active' ||
        (
          await c.query(
            "SELECT 1 FROM club_closures WHERE club=$1 AND day=($2::timestamptz AT TIME ZONE 'Asia/Tehran')::date",
            [id, v.starts],
          )
        ).rowCount ||
        (
          await c.query(
            'SELECT 1 FROM club_slots WHERE club=$1 AND NOT cancelled AND starts<$3 AND ends>$2',
            [id, v.starts, v.ends],
          )
        ).rowCount
      )
        throw new ConflictException();
      return (
        await c.query(
          'INSERT INTO club_slots(club,starts,ends,capacity,price) VALUES($1,$2,$3,$4,$5) RETURNING id',
          [id, v.starts, v.ends, v.capacity, v.price],
        )
      ).rows[0];
    });
  }
  cancel(a: Actor, id: string, sid: string) {
    return this.db.transaction(async (c) => {
      await this.clubs.get(a, id, c);
      const r = await c.query(
        'UPDATE club_slots SET cancelled=true WHERE club=$1 AND id=$2 AND starts>now() AND NOT cancelled AND NOT EXISTS(SELECT 1 FROM club_bookings WHERE slot=$2 AND admitted_at IS NOT NULL) RETURNING id',
        [id, sid],
      );
      if (!r.rowCount) throw new ConflictException();
      await c.query(
        `WITH affected AS (
          UPDATE club_bookings SET cancelled=true WHERE slot=$1 AND NOT cancelled
          RETURNING user_id,hold_until
        ) INSERT INTO club_alerts(user_id,message)
        SELECT user_id,coalesce(c.profile->>'name','') || ' • سانس شما لغو شد'
        FROM affected CROSS JOIN clubs c WHERE c.id=$2 AND (hold_until IS NULL OR hold_until>now())`,
        [sid, id],
      );
      return r.rows[0];
    });
  }
  reserve(user: string, id: string, sid: string, body?: unknown) {
    return this.db.transaction(async (c) => {
      const slot = await c.query(
        `SELECT s.capacity,s.price,s.starts FROM club_slots s JOIN clubs c ON c.id=s.club WHERE ${visible} AND s.id=$1 AND s.club=$2 AND starts>now() AND NOT cancelled FOR UPDATE OF s`,
        [sid, id],
      );
      if (!slot.rowCount) throw new NotFoundException();
      await c.query(
        'UPDATE club_bookings SET cancelled=true WHERE slot=$1 AND NOT cancelled AND hold_until<=now()',
        [sid],
      );
      const seats = await c.query(
        'SELECT count(*)::int AS used FROM club_bookings WHERE slot=$1 AND NOT cancelled',
        [sid],
      );
      if (seats.rows[0].used >= slot.rows[0].capacity)
        throw new ConflictException();
      const bill = await quote(
        c,
        id,
        user,
        slot.rows[0].price,
        slot.rows[0].starts,
        body,
      );
      const result = await c.query(
        "INSERT INTO club_bookings(slot,user_id,payable,promotion,membership,cutoff,hold_until) SELECT id,$2,$3::int,$4,$5,coalesce((SELECT cutoff FROM club_terms WHERE club=$6),0),CASE WHEN $3::int>0 THEN least(starts,now()+interval '10 minutes') END FROM club_slots WHERE id=$1 ON CONFLICT DO NOTHING RETURNING id,hold_until AS expires",
        [sid, user, bill.price, bill.promotion, bill.membership, id],
      );
      if (!result.rowCount) throw new ConflictException();
      return result.rows[0];
    });
  }
  async release(user: string, id: string) {
    const r = await this.db
      .database()
      .query(
        'UPDATE club_bookings b SET cancelled=true FROM club_slots s WHERE b.slot=s.id AND b.id=$1 AND b.user_id=$2 AND b.admitted_at IS NULL AND NOT b.cancelled AND (b.hold_until IS NULL OR b.hold_until>now()) AND (b.hold_until IS NOT NULL OR s.starts>now()+make_interval(mins=>b.cutoff)) RETURNING b.id',
        [id, user],
      );
    if (!r.rowCount) throw new NotFoundException();
    return r.rows[0];
  }
  async mine(user: string) {
    return (
      await this.db
        .database()
        .query(
          "SELECT b.id,b.cancelled,r.admitted_at AS admitted,(NOT b.cancelled AND r.admitted_at IS NULL AND s.starts>now() AND (b.hold_until IS NOT NULL OR s.starts>now()+make_interval(mins=>r.cutoff))) AS cancellable,CASE WHEN NOT b.cancelled AND b.hold_until IS NULL AND r.admitted_at IS NULL AND s.ends>now() THEN r.ticket END AS ticket,b.payment,b.hold_until AS expires,s.starts,s.ends,coalesce(r.payable,s.price) AS price,c.id AS club,r.cutoff,c.profile->>'name' AS name FROM booking_status b JOIN club_bookings r ON r.id=b.id JOIN club_slots s ON s.id=b.slot JOIN clubs c ON c.id=s.club WHERE b.user_id=$1 ORDER BY starts DESC",
          [user],
        )
    ).rows;
  }
}
