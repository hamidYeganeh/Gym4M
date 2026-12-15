import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/service/database.service.js';
import { ZarinpalService } from './zarinpal.service.js';
import { refundEnabled } from './refunds.service.js';
import { SamanService } from './saman.service.js';
import { z } from 'zod';
@Injectable()
export class PaymentsService {
  constructor(
    private db: DatabaseService,
    private bank: SamanService,
  ) {}
  zarinpal(key: string, authority: string, status: string) {
    return new ZarinpalService(this.db).verify(key, authority, status);
  }
  checkout(user: string, id: string) {
    if (process.env.PAYMENT_PROVIDER === 'zarinpal')
      return new ZarinpalService(this.db).checkout(user, id);
    const cfg = this.bank.configuration();
    const bps = Number(process.env.BUSINESS_COMMISSION_BPS ?? 0);
    if (!Number.isInteger(bps) || bps < 0 || bps > 10000)
      throw new BadRequestException();
    return this.db.transaction(async (c) => {
      const b = await c.query(
        'SELECT coalesce(b.payable,s.price) AS price,b.hold_until,t.commission FROM club_bookings b JOIN club_slots s ON s.id=b.slot LEFT JOIN club_terms t ON t.club=s.club WHERE b.id=$1 AND user_id=$2 AND NOT b.cancelled AND NOT s.cancelled AND b.hold_until>now() AND s.price>0 FOR UPDATE OF b',
        [id, user],
      );
      if (!b.rowCount) throw new NotFoundException();
      const row = (
        await c.query(
          "INSERT INTO saman_payments(booking,amount,fee) VALUES($1,$2,round($2::bigint*$3::numeric/10000)) ON CONFLICT(booking) DO UPDATE SET booking=EXCLUDED.booking WHERE saman_payments.channel='bank' RETURNING order_id::text,amount::text,callback_id,token,state",
          [id, b.rows[0].price * 10, b.rows[0].commission ?? bps],
        )
      ).rows[0];
      if (row?.state !== 'pending') throw new ConflictException();
      const token =
        row.token ?? (await this.bank.token(row.order_id, row.amount));
      if (!row.token)
        await c.query('UPDATE saman_payments SET token=$1 WHERE booking=$2', [
          token,
          id,
        ]);
      cfg.callback.searchParams.set('key', row.callback_id);
      return {
        orderId: row.order_id,
        amountRial: Number(row.amount),
        expiresAt: b.rows[0].hold_until,
        method: 'POST',
        url: cfg.pay.href,
        fields: { Token: token, RedirectURL: cfg.callback.href },
      };
    });
  }
  async callback(key: string, body: unknown) {
    const v = z
      .object({
        ResNum: z.string().regex(/^\d{1,18}$/),
        State: z.string(),
        RefNum: z.string().max(128).optional(),
        MID: z.string().optional(),
      })
      .safeParse(body);
    if (!v.success) throw new BadRequestException();
    const { ResNum, RefNum, State, MID } = v.data;
    if (MID && MID !== this.bank.configuration().terminal)
      throw new BadRequestException();
    return this.db.transaction(async (c) => {
      const result = await c.query(
        "SELECT b.id,p.state,p.reference,p.amount::text FROM club_bookings b JOIN saman_payments p ON b.id=p.booking WHERE p.callback_id=$1 AND p.order_id=$2 AND p.channel='bank' AND p.token IS NOT NULL FOR UPDATE OF b,p",
        [key, ResNum],
      );
      if (!result.rowCount) throw new NotFoundException();
      const row = result.rows[0];
      if (row.reference) return { status: row.state };
      if (State !== 'OK' || !RefNum) return { status: 'unconfirmed' };
      const verified = await this.bank.verify(RefNum, ResNum, row.amount);
      if (!verified) return { status: 'unconfirmed' };
      const confirmed = await c.query(
        'UPDATE club_bookings SET hold_until=NULL WHERE id=$1 AND NOT cancelled AND hold_until>clock_timestamp()',
        [row.id],
      );
      const status = confirmed.rowCount ? 'paid' : 'refund_due';
      await c.query(
        'UPDATE saman_payments SET reference=$1,state=$2,verified_at=now(),updated_at=now() WHERE booking=$3',
        [RefNum, status, row.id],
      );
      await c.query(
        "INSERT INTO club_alerts(user_id,message) SELECT b.user_id,coalesce(cl.profile->>'name','') || ' • ' || $2::text FROM club_bookings b JOIN club_slots s ON s.id=b.slot JOIN clubs cl ON cl.id=s.club WHERE b.id=$1",
        [
          row.id,
          confirmed.rowCount
            ? 'پرداخت تأیید شد. بلیت در رزروهای من آماده است.'
            : 'مهلت رزرو پایان یافت یا رزرو لغو شد. پرداخت در انتظار بازپرداخت است.',
        ],
      );
      return { status };
    });
  }
  async ledger(actor: string, admin: boolean) {
    return (
      await this.db.database().query(
        `SELECT p.order_id::text AS id,p.channel,p.refund_session IS NOT NULL AS "refundClaimed",p.refund_code AS "refundCode",($3::boolean AND p.channel='zarinpal') AS "canRefund",p.amount::bigint::text AS rial,p.fee::text AS fee,p.requested_at AS requested,c.owner=$2 AS owner,p.reference,p.receipt,c.id AS "clubId",p.updated_at AS date,c.profile->>'name' AS club,
 CASE WHEN p.state='paid' AND s.ends<=now() THEN 'payable' ELSE bs.payment END AS status
 FROM saman_payments p JOIN booking_status bs ON bs.id=p.booking JOIN club_slots s ON bs.slot=s.id JOIN clubs c ON c.id=s.club WHERE $1 OR c.owner=$2 OR EXISTS(SELECT 1 FROM club_managers m WHERE m.club=c.id AND m.user_id=$2 AND NOT m.reception_only) ORDER BY p.updated_at DESC`,
        [admin, actor, admin && refundEnabled()],
      )
    ).rows;
  }
  async requestPayout(actor: string, id: string) {
    if (!/^\d{1,18}$/.test(id)) throw new BadRequestException();
    return this.db.transaction(async (c) => {
      const r = await c.query(
        "UPDATE saman_payments p SET requested_at=now(),updated_at=now() FROM club_bookings b JOIN club_slots s ON s.id=b.slot JOIN clubs c ON c.id=s.club WHERE p.booking=b.id AND p.order_id=$1 AND c.owner=$2 AND p.requested_at IS NULL AND p.state='paid' AND NOT b.cancelled AND s.ends<=now() RETURNING p.order_id",
        [id, actor],
      );
      if (!r.rowCount) throw new ConflictException();
      await c.query(
        "INSERT INTO activity(actor,action,details) VALUES($1,'payout_request',$2)",
        [actor, { order: id }],
      );
      return { id };
    });
  }
  async reconcile(actor: string, id: string, body: unknown) {
    const input = z
      .strictObject({
        action: z.enum(['settled', 'refunded']),
        receipt: z.string().trim().min(3).max(100),
      })
      .safeParse(body);
    if (!input.success || !/^\d{1,18}$/.test(id))
      throw new BadRequestException();
    const { action, receipt } = input.data;
    return this.db.transaction(async (c) => {
      const r = await c.query(
        `UPDATE saman_payments p SET state=$1,receipt=$2,processed_by=$3,updated_at=now() FROM club_bookings b JOIN club_slots s ON s.id=b.slot WHERE p.booking=b.id AND p.order_id=$4 AND (($1='settled' AND p.state='paid' AND NOT b.cancelled AND s.ends<=now()) OR ($1='refunded' AND p.state='refund_due')) RETURNING p.order_id`,
        [action, receipt, actor, id],
      );
      if (!r.rowCount) throw new ConflictException();
      await c.query(
        'INSERT INTO activity(actor,action,details) VALUES($1,$2,$3)',
        [actor, action, { order: id, receipt }],
      );
      await c.query(
        "INSERT INTO club_alerts(user_id,message,business) SELECT CASE WHEN $2='settled' THEN cl.owner ELSE b.user_id END,$3,$2='settled' FROM saman_payments p JOIN club_bookings b ON b.id=p.booking JOIN club_slots s ON s.id=b.slot JOIN clubs cl ON cl.id=s.club WHERE p.order_id=$1",
        [
          id,
          action,
          (action === 'settled' ? 'تسویه ثبت شد • ' : 'بازپرداخت ثبت شد • ') +
            receipt,
        ],
      );
      return { id };
    });
  }
}
