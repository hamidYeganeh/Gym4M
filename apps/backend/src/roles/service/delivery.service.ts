import {
  Injectable,
  Logger,
  type OnModuleInit,
  type OnModuleDestroy,
} from '@nestjs/common';
import { DatabaseService } from '../../database/service/database.service.js';
type Job = {
  id: string;
  channel: 'sms' | 'push';
  user_id: string;
  phone_number: string;
  message: string;
};
@Injectable()
export class DeliveryService implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly db: DatabaseService) {}
  private timer?: NodeJS.Timeout;
  onModuleInit() {
    if (process.env.DATABASE_URL)
      this.timer = setInterval(
        () =>
          void this.deliver().catch(() =>
            Logger.error('Notification queue unavailable'),
          ),
        2000,
      );
  }
  onModuleDestroy() {
    clearInterval(this.timer);
  }
  async deliver() {
    const db = this.db.database();
    const { rows } = await db.query<Job>(`WITH due AS (
 SELECT id,channel FROM notification_deliveries WHERE delivered_at IS NULL AND next_attempt<=now()
 ORDER BY next_attempt LIMIT 10 FOR UPDATE SKIP LOCKED)
 UPDATE notification_deliveries d SET attempts=attempts+1,next_attempt=now()+ interval '30 seconds'*power(2,least(attempts,7))
 FROM due,account_notifications n,auth_users u
 WHERE (d.id,d.channel)=(due.id,due.channel) AND n.id=d.id AND u.id=n.user_id
 RETURNING d.id,d.channel,n.user_id,u.phone_number,n.message`);
    await Promise.all(
      rows.map(async (job) => {
        if (await this.send(job).catch(() => false))
          await db.query(
            'UPDATE notification_deliveries SET delivered_at=now() WHERE id=$1 AND channel=$2',
            [job.id, job.channel],
          );
      }),
    );
  }
  private async send(job: Job) {
    const {
      KAVENEGAR_API_KEY: key,
      PUSH_WEBHOOK_URL: url,
      PUSH_WEBHOOK_TOKEN: token,
    } = process.env;
    const options = {
      method: 'POST',
      redirect: 'error' as const,
      signal: AbortSignal.timeout(8000),
    };
    if (job.channel === 'sms') {
      if (!key) return false;
      const response = await fetch(
        'https://api.kavenegar.com/v1/' + key + '/sms/send.json',
        {
          ...options,
          body: new URLSearchParams({
            receptor: '0' + job.phone_number.slice(3),
            message: job.message,
          }),
        },
      );
      return (
        response.ok &&
        ((await response.json()) as { return?: { status: number } }).return
          ?.status === 200
      );
    }
    if (!url || !token) return false;
    return (
      await fetch(url, {
        ...options,
        headers: {
          Authorization: 'Bearer ' + token,
          'Content-Type': 'application/json',
          'Idempotency-Key': job.id,
        },
        body: JSON.stringify({
          id: job.id,
          userId: job.user_id,
          message: job.message,
        }),
      })
    ).ok;
  }
}
