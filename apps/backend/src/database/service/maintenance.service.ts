import { Injectable, Logger } from '@nestjs/common';
import { Queue, Worker } from 'bullmq';
import { DatabaseService } from './database.service.js';
@Injectable()
export class MaintenanceService {
  constructor(private db: DatabaseService) {}
  private queue?: Queue;
  private worker?: Worker;
  onModuleInit() {
    if (
      !process.env.REDIS_URL ||
      !process.env.DATABASE_URL ||
      process.env.NODE_ENV === 'test'
    )
      return;
    const url = new URL(process.env.REDIS_URL);
    const connection = {
      host: url.hostname,
      port: Number(url.port || 6379),
      password: url.password || undefined,
      username: url.username || undefined,
      ...(url.protocol === 'rediss:' ? { tls: {} } : {}),
    };
    const name = 'gym4me-session-maintenance';
    const report = () =>
      Logger.error('Maintenance job unavailable', MaintenanceService.name);
    this.queue = new Queue(name, { connection });
    this.queue.on('error', report);
    this.worker = new Worker(
      name,
      async (job) => {
        if (job.name === 'reminders') await this.remind();
        else await this.cleanup();
      },
      { connection },
    );
    this.worker.on('error', report);
    this.worker.on('failed', report);
    void this.queue
      .upsertJobScheduler(
        'booking-reminders',
        { every: 300000 },
        { name: 'reminders', opts: { removeOnComplete: 12, removeOnFail: 24 } },
      )
      .catch(report);
    void this.queue
      .upsertJobScheduler(
        'hourly',
        { every: 3600000 },
        { name: 'expire', opts: { removeOnComplete: 24, removeOnFail: 50 } },
      )
      .catch(report);
  }
  async remind() {
    await this.db.database().query(`WITH due AS (
UPDATE club_bookings b SET reminded_at=now() FROM club_slots s JOIN clubs c ON c.id=s.club
WHERE b.slot=s.id AND s.starts>now() AND s.starts<=now()+interval '60 minutes'
AND b.reminded_at IS NULL AND NOT b.cancelled AND b.hold_until IS NULL AND NOT s.cancelled AND b.admitted_at IS NULL
RETURNING b.user_id,coalesce(c.profile->>'name','') AS name,s.starts)
INSERT INTO club_alerts(user_id,message) SELECT user_id,'یادآوری سانس • '||name||' • ساعت '||to_char(starts AT TIME ZONE 'Asia/Tehran','HH24:MI') FROM due`);
  }
  async cleanup() {
    await this.db.transaction(async (c) => {
      await c.query(
        "DELETE FROM club_documents WHERE club IS NULL AND created_at<now()-interval '1 day'",
      );
      await c.query('DELETE FROM auth_sessions WHERE expires_at<now()');
      await c.query('DELETE FROM phone_changes WHERE expires_at<now()');
      await c.query(
        "DELETE FROM auth_challenges WHERE expires_at<now()-interval '1 day'",
      );
      await c.query(
        "DELETE FROM auth_rate_events WHERE created_at<now()-interval '1 day'",
      );
    });
  }
  async onModuleDestroy() {
    await this.worker?.close();
    await this.queue?.close();
  }
}
