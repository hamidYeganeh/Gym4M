import {
  Injectable,
  ServiceUnavailableException,
  ConflictException,
  BadGatewayException,
} from '@nestjs/common';
import { z } from 'zod';
import { DatabaseService } from '../../database/service/database.service.js';
const list =
  'query Orders($terminal:ID!,$offset:Int){transactions:GetTransactions(terminal_id:$terminal,limit:50,offset:$offset){id amount description}}';
const submit =
  'mutation RequestRefund($session:ID!,$amount:BigInteger!){resource:AddRefund(session_id:$session,amount:$amount){id amount}}';
const key = z
  .union([z.number().int().positive(), z.string().regex(/^\d+$/)])
  .transform(String);
async function graph(
  query: string,
  variables: Record<string, string | number>,
) {
  try {
    const response = await fetch('https://next.zarinpal.com/api/v4/graphql/', {
      method: 'POST',
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + process.env.ZARINPAL_ACCESS_TOKEN,
      },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw Error();
    const data = await response.json();
    if (data.errors?.length) throw Error();
    return data.data;
  } catch {
    throw new BadGatewayException();
  }
}
export const refundEnabled = () =>
  !!(
    process.env.ZARINPAL_MODE === 'production' &&
    process.env.PAYMENT_PROVIDER === 'zarinpal' &&
    process.env.ZARINPAL_ACCESS_TOKEN &&
    process.env.ZARINPAL_TERMINAL_ID
  );
async function lookup(booking: string, amount: string) {
  for (let offset = 0; offset < 500; offset += 50) {
    const result = z
      .object({
        transactions: z.array(
          z.object({
            id: key,
            amount: key,
            description: z.string().nullable(),
          }),
        ),
      })
      .safeParse(
        await graph(list, {
          terminal: process.env.ZARINPAL_TERMINAL_ID!,
          offset,
        }),
      );
    if (!result.success) throw new BadGatewayException();
    const found = result.data.transactions.find(
      (t) => t.amount === amount && t.description === 'Gym4Me ' + booking,
    );
    if (found) return found.id;
    if (result.data.transactions.length < 50) break;
  }
  throw new ConflictException();
}
@Injectable()
export class RefundsService {
  constructor(private db: DatabaseService) {}
  async request(actor: string, order: string) {
    if (!refundEnabled()) throw new ServiceUnavailableException();
    if (!/^\d{1,18}$/.test(order)) throw new ConflictException();
    const {
      rows: [p],
    } = await this.db
      .database()
      .query(
        "SELECT booking,amount::text FROM saman_payments WHERE order_id=$1 AND channel='zarinpal' AND state='refund_due' AND reference IS NOT NULL AND refund_session IS NULL",
        [order],
      );
    if (!p) throw new ConflictException();
    const session = await lookup(p.booking, p.amount);
    // Persist the claim before sending money. A timeout requires manual reconciliation.
    await this.db.transaction(async (c) => {
      const claim = await c.query(
        "UPDATE saman_payments SET refund_session=$1,updated_at=now() WHERE order_id=$2 AND state='refund_due' AND refund_session IS NULL",
        [session, order],
      );
      if (!claim.rowCount) throw new ConflictException();
      await c.query(
        "INSERT INTO activity(actor,action,details) VALUES($1,'refund_request',$2)",
        [actor, { order, session }],
      );
    });
    const response = z
      .object({ resource: z.object({ id: key, amount: key }) })
      .safeParse(await graph(submit, { session, amount: Number(p.amount) }));
    if (!response.success || response.data.resource.amount !== p.amount)
      throw new BadGatewayException();
    const id = response.data.resource.id;
    await this.db
      .database()
      .query(
        'UPDATE saman_payments SET refund_code=$1,updated_at=now() WHERE order_id=$2',
        [id, order],
      );
    return { id };
  }
}
