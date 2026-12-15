import { ConflictException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/service/database.service.js';
import { parse, profile, ticket, resolution } from '../dto/account.dto.js';
@Injectable()
export class AccountService {
  constructor(private db: DatabaseService) {}
  async summary(id: string) {
    const db = this.db.database();
    const sessions = await db.query(
      'SELECT audience,device,created_at,expires_at FROM auth_sessions WHERE user_id=$1 AND expires_at>now() ORDER BY created_at DESC',
      [id],
    );
    const requests = await db.query(
      'SELECT id,kind,details,status,response,created_at FROM account_requests WHERE user_id=$1 ORDER BY created_at DESC',
      [id],
    );
    const user = await db.query(
      'SELECT firstname,lastname,city FROM auth_users WHERE id=$1',
      [id],
    );
    return {
      ...user.rows[0],
      sessions: sessions.rows,
      requests: requests.rows,
    };
  }
  async update(id: string, body: unknown) {
    const p = parse(profile, body);
    await this.db
      .database()
      .query(
        'UPDATE auth_users SET firstname=$2,lastname=$3,city=$4 WHERE id=$1',
        [id, p.firstname, p.lastname, p.city],
      );
    return { ok: true };
  }
  async revoke(id: string) {
    await this.db.transaction(async (c) => {
      await c.query('SELECT id FROM auth_users WHERE id=$1 FOR UPDATE', [id]);
      await c.query('DELETE FROM auth_sessions WHERE user_id=$1', [id]);
      await c.query('DELETE FROM phone_changes WHERE user_id=$1', [id]);
      await c.query(
        'UPDATE auth_challenges SET used_at=now() WHERE user_id=$1 AND used_at IS NULL',
        [id],
      );
    });
    return { ok: true };
  }
  async submit(id: string, body: unknown) {
    const t = parse(ticket, body);
    const result = await this.db
      .database()
      .query(
        'INSERT INTO account_requests(user_id,kind,details) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING id',
        [id, t.kind, t.details],
      );
    if (!result.rowCount) throw new ConflictException();
    return result.rows[0];
  }
  async pending() {
    return (
      await this.db
        .database()
        .query(
          "SELECT * FROM account_requests WHERE status='pending' ORDER BY created_at",
        )
    ).rows;
  }
  async resolve(actor: string, id: string, body: unknown) {
    const t = parse(resolution, body);
    const result = await this.db
      .database()
      .query(
        "UPDATE account_requests SET status=$2,response=$3,reviewer=$4 WHERE id=$1 AND status='pending' RETURNING id",
        [id, t.status, t.response, actor],
      );
    if (!result.rowCount) throw new ConflictException();
    return result.rows[0];
  }
}
