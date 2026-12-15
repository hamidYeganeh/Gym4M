import { ConflictException } from '@nestjs/common';
import type { PoolClient } from 'pg';
export async function payWallet(c: PoolClient, user: string, id: string) {
  await c.query('SELECT id FROM auth_users WHERE id=$1 FOR UPDATE', [user]);
  const {
    rows: [b],
  } = await c.query(
    `SELECT b.payable,coalesce(t.commission,$3::int) AS commission FROM club_bookings b JOIN club_slots s ON s.id=b.slot LEFT JOIN club_terms t ON t.club=s.club WHERE b.id=$1 AND b.user_id=$2 AND b.hold_until>now() AND NOT b.cancelled AND NOT s.cancelled AND b.payable>0 AND NOT EXISTS(SELECT 1 FROM saman_payments WHERE booking=b.id) FOR UPDATE OF b`,
    [id, user, Number(process.env.BUSINESS_COMMISSION_BPS ?? 0)],
  );
  if (!b || b.commission < 0 || b.commission > 10000)
    throw new ConflictException();
  const debit = await c.query(
    'INSERT INTO wallet_entries(owner,amount,booking) SELECT $1,-$2::int,$3 WHERE (SELECT coalesce(sum(amount),0) FROM wallet_entries WHERE owner=$1)>=$2',
    [user, b.payable, id],
  );
  if (!debit.rowCount) throw new ConflictException();
  await c.query(
    'UPDATE club_bookings SET wallet_paid=true,hold_until=NULL WHERE id=$1',
    [id],
  );
  await c.query(
    "INSERT INTO saman_payments(booking,amount,fee,state,channel,verified_at) VALUES($1,$2,$3,'paid','wallet',now())",
    [id, b.payable * 10, Math.round((b.payable * b.commission) / 1000)],
  );
  return { affected: 1 };
}
