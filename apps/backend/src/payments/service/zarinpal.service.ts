import {
  BadGatewayException,
  ServiceUnavailableException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { z } from 'zod';
import { DatabaseService } from '../../database/service/database.service.js';
function settings() {
  const merchant_id = process.env.ZARINPAL_MERCHANT_ID;
  const sandbox = process.env.ZARINPAL_MODE === 'sandbox';
  if (
    !merchant_id ||
    !z.uuid().safeParse(merchant_id).success ||
    (!sandbox && process.env.ZARINPAL_MODE !== 'production')
  )
    throw new ServiceUnavailableException();
  return {
    merchant_id,
    channel: sandbox ? 'zarinpal-test' : 'zarinpal',
    origin: sandbox
      ? 'https://sandbox.zarinpal.com'
      : 'https://payment.zarinpal.com',
  };
}
const answer = z.object({
  data: z.object({
    code: z.number(),
    authority: z
      .string()
      .regex(/^[A-Za-z0-9]{20,64}$/)
      .optional(),
    ref_id: z
      .union([z.number().int().positive(), z.string().regex(/^[0-9]+$/)])
      .optional(),
  }),
});
async function send(path: 'request' | 'verify', payload: object) {
  const cfg = settings();
  try {
    const res = await fetch(cfg.origin + '/pg/v4/payment/' + path + '.json', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ ...payload, merchant_id: cfg.merchant_id }),
    });
    if (!res.ok) throw new BadGatewayException();
    return answer.parse(await res.json()).data;
  } catch {
    throw new BadGatewayException();
  }
}
export class ZarinpalService {
  constructor(private db: DatabaseService) {}
  checkout(user: string, id: string) {
    const cfg = settings();
    return this.db.transaction(async (c) => {
      const {
        rows: [b],
      } = await c.query(
        `SELECT coalesce(b.payable,s.price) AS price,b.hold_until,t.commission FROM club_bookings b JOIN club_slots s ON s.id=b.slot LEFT JOIN club_terms t ON t.club=s.club WHERE b.id=$1 AND user_id=$2 AND NOT b.cancelled AND NOT s.cancelled AND b.hold_until>now() FOR UPDATE OF b`,
        [id, user],
      );
      if (!b) throw new NotFoundException();
      const bps =
        b.commission ?? Number(process.env.BUSINESS_COMMISSION_BPS ?? 0);
      const amount = b.price * 10;
      if (!Number.isInteger(bps) || bps < 0 || bps > 10000 || amount < 1000)
        throw new ConflictException();
      const {
        rows: [order],
      } = await c.query(
        `INSERT INTO saman_payments(booking,amount,fee,channel) VALUES($1,$2,$3,$4) ON CONFLICT(booking) DO UPDATE SET booking=excluded.booking WHERE saman_payments.channel=$4 AND saman_payments.state='pending' RETURNING order_id::text,token,callback_id`,
        [id, amount, Math.round((amount * bps) / 10000), cfg.channel],
      );
      if (!order) throw new ConflictException();
      if (!order.token) {
        const data = await send('request', {
          amount,
          description: 'Gym4Me ' + id,
          callback_url:
            'https://app.gym4me.ir/api/v1/payments/zarinpal/callback?key=' +
            order.callback_id,
        });
        if (data.code !== 100 || !data.authority)
          throw new BadGatewayException();
        order.token = data.authority;
        await c.query('UPDATE saman_payments SET token=$1 WHERE booking=$2', [
          order.token,
          id,
        ]);
      }
      return {
        method: 'GET',
        url: cfg.origin + '/pg/StartPay/' + order.token,
        orderId: order.order_id,
        amountRial: amount,
        expiresAt: b.hold_until,
      };
    });
  }
  verify(key: string, authority: string, status: string) {
    const cfg = settings();
    return this.db.transaction(async (c) => {
      const {
        rows: [p],
      } = await c.query(
        'SELECT p.booking,p.amount,p.state,p.reference FROM saman_payments p JOIN club_bookings b ON b.id=p.booking WHERE p.callback_id=$1 AND p.token=$2 AND p.channel=$3 FOR UPDATE OF b,p',
        [key, authority, cfg.channel],
      );
      if (!p) throw new NotFoundException();
      if (p.reference) return { status: p.state };
      if (status !== 'OK' || p.state !== 'pending')
        return { status: 'unconfirmed' };
      const data = await send('verify', {
        amount: Number(p.amount),
        authority,
      });
      if (![100, 101].includes(data.code) || !data.ref_id)
        return { status: 'unconfirmed' };
      const result = await c.query(
        'UPDATE club_bookings SET hold_until=NULL WHERE id=$1 AND NOT cancelled AND hold_until>clock_timestamp()',
        [p.booking],
      );
      const state = result.rowCount ? 'paid' : 'refund_due';
      await c.query(
        'UPDATE saman_payments SET state=$1,reference=$2,verified_at=now(),updated_at=now() WHERE booking=$3',
        [state, String(data.ref_id), p.booking],
      );
      await c.query(
        'INSERT INTO club_alerts(user_id,message) SELECT user_id,$2 FROM club_bookings WHERE id=$1',
        [
          p.booking,
          state === 'paid'
            ? 'پرداخت تأیید شد. بلیت شما آماده است.'
            : 'پرداخت خارج از مهلت رزرو در انتظار بازپرداخت است.',
        ],
      );
      return { status: state };
    });
  }
}
