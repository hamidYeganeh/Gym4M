import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/service/database.service.js';
import {
  application,
  decision,
  filters,
  type ApplicationDto,
  type DecisionDto,
} from '../dto/role.dto.js';
const fields =
  'id,name,role,status,submitted_at AS "submittedAt",phone_number AS "phoneNumber",description,reviewer,decided_at AS "decidedAt",reason';
@Injectable()
export class RolesService {
  constructor(private readonly db: DatabaseService) {}
  submit(id: string, body: ApplicationDto) {
    const { role, name, phone, description } = application(body);
    return this.db.transaction(async (c) => {
      const {
        rows: [user],
      } = await c.query<{ roles: string[]; phone_number: string }>(
        'SELECT roles,phone_number FROM auth_users WHERE id=$1 FOR UPDATE',
        [id],
      );
      if (user?.phone_number !== phone) throw new ForbiddenException();
      if (user.roles.includes(role)) throw new ConflictException();
      if(role==='business'){
        await c.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',['application:'+phone]);
        const pending=await c.query('SELECT '+fields+" FROM role_requests WHERE phone_number=$1 AND role='business' AND status='pending' AND (user_id=$2 OR user_id IS NULL)",[phone,id]);
        if(pending.rowCount) return pending.rows[0];
      }
      const result = await c.query(
        `INSERT INTO role_requests(user_id,role,name,phone_number,description) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING ${fields}`,
        [id, role, name, phone, description],
      );
      if (!result.rowCount) throw new ConflictException();
      await c.query("INSERT INTO role_receipts(id) VALUES($1)",[result.rows[0].id]);
      return result.rows[0];
    });
  }
  async inbox(id: string, business = false) {
    return (
      await this.db
        .database()
        .query(
          `SELECT id,message,created_at AS "createdAt" FROM (SELECT r.id,'درخواست نقش ثبت شد و در انتظار بررسی است' AS message,r.submitted_at AS created_at,r.user_id FROM role_requests r JOIN role_receipts t ON t.id=r.id WHERE r.status='pending' AND (NOT $2::boolean OR r.role='business') UNION ALL SELECT id,message,created_at,user_id FROM account_notifications WHERE NOT $2::boolean UNION ALL SELECT id,message,created_at,user_id FROM club_alerts WHERE business=$2) inbox WHERE user_id=$1 ORDER BY created_at DESC LIMIT 100`,
          [id, business],
        )
    ).rows;
  }
  async list(query: Record<string, string>) {
    const { page, status, role } = filters(query);
const order=query.sort==='name'?'name ASC':query.sort==='oldest'?'submitted_at ASC':'submitted_at DESC';
    return (
      await this.db
        .database()
        .query(
          `SELECT id,name,role,status,submitted_at AS "submittedAt" FROM role_requests WHERE ($1::text IS NULL OR status=$1) AND ($2::text IS NULL OR role=$2) ORDER BY ${order},id LIMIT 25 OFFSET $3`,
          [status, role, (page - 1) * 25],
        )
    ).rows;
  }
  async details(id: string) {
    const result = await this.db
      .database()
      .query('SELECT ' + fields + `, (SELECT json_agg(json_build_object('businessName',b.business_name,'city',b.city,'ownerName',b.owner_name,'description',b.description,'createdAt',b.created_at) ORDER BY b.created_at) FROM business_applications b WHERE b.role_id=role_requests.id) AS applications FROM role_requests WHERE id=$1`, [id]);
    if (!result.rowCount) throw new NotFoundException();
    return result.rows[0];
  }
  decide(id: string, reviewer: string, body: DecisionDto) {
    const { status, reason } = decision(body);
    return this.db.transaction(async (c) => {
      const {
        rows: [item],
      } = await c.query<{
        user_id: string;
        role: string;
        status: string;
        phone_number: string;
      }>('SELECT * FROM role_requests WHERE id=$1 FOR UPDATE', [id]);
      if (!item) throw new NotFoundException();
      if (item.status !== 'pending') throw new ConflictException(item.status);
      const user = await c.query(
        'SELECT id FROM auth_users WHERE id=$1 AND phone_number=$2 FOR UPDATE',
        [item.user_id, item.phone_number],
      );
      if (!user.rowCount && (item.user_id || status === 'accepted')) throw new ConflictException('Account phone changed');
      let message =
        'درخواست نقش ' +
        (item.role === 'business' ? 'مالک' : 'مربی') +
        ' رد شد. دلیل رد ' +
        reason;
      if (status === 'accepted') {
        const business = item.role === 'business';
        const url = business
          ? process.env.BUSINESS_SIGN_IN_URL
          : process.env.COACH_PROFILE_URL;
        if (!url)
          throw new ServiceUnavailableException(
            'Missing notification destination',
          );
        message = business
          ? 'درخواست مالک تأیید شد. ورود به پنل کسب‌وکار ' + url
          : 'درخواست مربی تأیید شد. مشاهده حساب ' + url;
        await c.query(
          'UPDATE auth_users SET roles=array_append(roles,$2) WHERE id=$1 AND NOT ($2=ANY(roles))',
          [item.user_id, item.role],
        );
      }
      const result = await c.query(
        `UPDATE role_requests SET status=$2,reason=$3,reviewer=$4,decided_at=now() WHERE id=$1 RETURNING ${fields}`,
        [id, status, reason, reviewer],
      );
      await c.query("UPDATE business_applications SET reviewed_at=coalesce(reviewed_at,now()),reviewer=coalesce(reviewer,$2) WHERE role_id=$1",[id,reviewer]);
      await c.query(
        'INSERT INTO account_notifications(id,user_id,message) VALUES($1,$2,$3)',
        [id, item.user_id, message],
      );
      await c.query(
        "INSERT INTO notification_deliveries(id,channel) VALUES($1,'sms'),($1,'push')",
        [id],
      );
      return result.rows[0];
    });
  }
}
