import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { PoolClient } from 'pg';
import type { z } from 'zod';
import type { reception } from '../dto/reception.dto.js';
import type { Actor, Club } from '../dto/club.dto.js';
type Action = z.infer<typeof reception>;
export async function deskAction(
  c: PoolClient,
  a: Actor,
  club: Club,
  input: Action,
) {
  const id = club.id;
  if (input.action === 'staff') {
    if (!a.admin && club.owner !== a.id) throw new ForbiddenException();
    const member = await c.query(
      "SELECT id FROM auth_users WHERE phone_number=$1 AND id<>$2 AND ($3 OR (NOT blocked AND 'business'=ANY(roles)))",
      [input.phone, club.owner, input.level === 'remove'],
    );
    if (!member.rowCount) throw new NotFoundException();
    const uid = member.rows[0].id;
    if (input.level === 'remove') {
      const r = await c.query(
        'DELETE FROM club_managers WHERE club=$1 AND user_id=$2',
        [id, uid],
      );
      if (!r.rowCount) throw new NotFoundException();
    } else
      await c.query(
        'INSERT INTO club_managers(club,user_id,reception_only) VALUES($1,$2,$3) ON CONFLICT(club,user_id) DO UPDATE SET reception_only=EXCLUDED.reception_only',
        [id, uid, input.level === 'reception'],
      );
    await c.query('UPDATE clubs SET version=version+1 WHERE id=$1', [id]);
    return { subject: uid, reason: input.level };
  }
  if (input.action === 'desk') {
    if (club.status !== 'active') throw new ConflictException();
    const seat = await c.query(
      "SELECT s.capacity,u.id FROM club_slots s CROSS JOIN auth_users u WHERE s.club=$1 AND s.id=$2 AND NOT s.cancelled AND s.starts>now() AND u.phone_number=$3 AND NOT u.blocked AND 'user'=ANY(u.roles) FOR UPDATE OF s",
      [id, input.slot, input.phone],
    );
    if (!seat.rowCount) throw new NotFoundException();
    await c.query(
      'UPDATE club_bookings SET cancelled=true WHERE slot=$1 AND NOT cancelled AND hold_until<=now()',
      [input.slot],
    );
    const booking = await c.query(
      'INSERT INTO club_bookings(slot,user_id,desk_agent) SELECT $1,$2,$3 WHERE (SELECT count(*) FROM current_bookings WHERE slot=$1)<$4 ON CONFLICT DO NOTHING RETURNING id',
      [input.slot, seat.rows[0].id, a.id, seat.rows[0].capacity],
    );
    if (!booking.rowCount) throw new ConflictException();
    return { subject: seat.rows[0].id, reason: booking.rows[0].id };
  }
  const admit = input.action === 'admit';
  if (admit && club.status !== 'active') throw new ConflictException();
  const result = await c.query(
    `UPDATE club_bookings b SET ${admit ? 'admitted_at=now(),admitted_by=$3' : 'cancelled=true'}
 FROM club_slots s WHERE s.id=b.slot AND s.club=$1 AND NOT s.cancelled AND NOT b.cancelled AND b.admitted_at IS NULL
 AND ${admit ? "b.ticket=$2 AND b.hold_until IS NULL AND s.starts<=now()+interval '15 minutes' AND s.ends>now()" : 'b.id=$2 AND s.starts>now() AND (b.hold_until IS NULL OR b.hold_until>now())'}
 RETURNING b.id,b.user_id`,
    admit ? [id, input.ticket, a.id] : [id, input.booking],
  );
  if (!result.rowCount) throw new ConflictException();
  return { subject: result.rows[0].user_id, reason: result.rows[0].id };
}
