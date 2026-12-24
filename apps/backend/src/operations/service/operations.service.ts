import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/service/database.service.js';
import { z } from 'zod';
import { parse } from '../../account/dto/account.dto.js';
@Injectable()
export class OperationsService {
  async health() {
    await this.db.database().query('SELECT 1');
  }
  constructor(private db: DatabaseService) {}
  async overview() {
    return (
      await this.db
        .database()
        .query(
          "SELECT (SELECT count(*) FROM auth_users WHERE deleted_at IS NULL) users,(SELECT count(*) FROM auth_users WHERE blocked AND deleted_at IS NULL) blocked,(SELECT count(*) FROM role_requests WHERE status='pending') pending,(SELECT count(*) FROM resources WHERE deleted_at IS NULL) resources,(SELECT count(*) FROM media_objects WHERE deleted_at IS NULL) media",
        )
    ).rows[0];
  }
  async geography(days: number) {
    return (
      await this.db.database().query(
        `WITH locations AS (
 SELECT id,coalesce(nullif(trim(profile->>'province'),''),'نامشخص') province,coalesce(nullif(trim(profile->>'city'),''),'نامشخص') city FROM clubs WHERE status<>'trash'
), counts AS (
 SELECT s.club,count(*)::int bookings FROM booking_status b JOIN club_slots s ON s.id=b.slot
 WHERE NOT b.cancelled AND b.payment IN ('paid','settled','free','legacy') AND b.created_at >= (((now() AT TIME ZONE 'Asia/Tehran')::date-($1::int-1))::timestamp AT TIME ZONE 'Asia/Tehran') GROUP BY s.club
), totals AS (
 SELECT province,city,count(*)::int clubs,coalesce(sum(bookings),0)::int bookings FROM locations l LEFT JOIN counts c ON c.club=l.id GROUP BY GROUPING SETS ((province,city),(province))
), trainers AS (
 SELECT province,city,count(distinct coach)::int coaches FROM locations l JOIN club_coaches cc ON cc.club=l.id GROUP BY GROUPING SETS ((province,city),(province))
)
SELECT t.*,coalesce(tr.coaches,0) coaches FROM totals t LEFT JOIN trainers tr ON tr.province=t.province AND tr.city IS NOT DISTINCT FROM t.city`,
        [days],
      )
    ).rows;
  }
  async logs(q: string, page: number) {
    return (
      await this.db.database().query(
        `WITH events AS (
SELECT 'a'||id AS key,actor,action,subject,created_at,details FROM activity
UNION ALL SELECT 'r'||event_id,actor,action,resource_id,created_at,jsonb_build_object('name',record->>'name','kind',record->>'kind','response',jsonb_build_object('id',resource_id,'active',record->'active','version',record->'version','parent',record->'parent','deletedAt',record->'deleted_at')) FROM resource_events)
SELECT e.*,concat_ws(' ',u.firstname,u.lastname) AS person,count(*) OVER()::int AS total FROM events e LEFT JOIN auth_users u ON u.id=e.actor
WHERE $1='' OR strpos(lower(concat_ws(' ',u.firstname,u.lastname,e.subject,e.actor,e.action,e.details::text)),lower($1))>0
ORDER BY e.created_at DESC,e.key DESC LIMIT 20 OFFSET $2`,
        [q, (page - 1) * 20],
      )
    ).rows;
  }
  async panel(search: string) {
    const db = this.db.database();
    const users = (
      await db.query(
        "SELECT id,firstname,lastname,phone_number,blocked,roles,admin_profile FROM auth_users WHERE deleted_at IS NULL AND strpos(lower(concat_ws(' ',firstname,lastname,username,phone_number)),lower($1))>0 ORDER BY ('admin'=ANY(roles)) DESC,id LIMIT 100",
        [search],
      )
    ).rows;
    const profiles = (
      await db.query('SELECT * FROM admin_profiles ORDER BY name')
    ).rows;
    const events = (
      await db.query(
        "SELECT actor,action,subject,created_at,details FROM activity UNION ALL SELECT actor,action,resource_id,created_at,jsonb_build_object('name',record->>'name') FROM resource_events ORDER BY created_at DESC LIMIT 100",
      )
    ).rows;
    const settings = (await db.query('SELECT * FROM platform_settings'))
      .rows[0];
    return { users, profiles, events, settings };
  }
  async settings(actor: string, body: unknown) {
    const v = parse(
      z.object({
        site_name: z.string().trim().min(1).max(100),
        support_email: z.union([z.email(), z.literal('')]),
      }),
      body,
    );
    return this.db.transaction(async (c) => {
      await c.query(
        'UPDATE platform_settings SET site_name=$1,support_email=$2',
        [v.site_name, v.support_email],
      );
      await c.query(
        "INSERT INTO activity(actor,action,details) VALUES($1,'settings',$2)",
        [actor, v],
      );
      return v;
    });
  }
  async change(actor: string, id: string, body: unknown) {
    if (actor === id) throw new ConflictException();
    const v = parse(
      z.union([
        z.strictObject({ blocked: z.boolean() }),
        z.strictObject({ profile: z.string().nullable() }),
      ]),
      body,
    );
    return this.db.transaction(async (c) => {
      await c.query('LOCK TABLE auth_users IN SHARE ROW EXCLUSIVE MODE');
      const admin = (
        await c.query(
          "SELECT id FROM auth_users WHERE id=$1 AND admin_profile='super' AND 'admin'=ANY(roles) AND NOT blocked",
          [actor],
        )
      ).rowCount;
      if (!admin) throw new ConflictException();
      const user = (await c.query('SELECT * FROM auth_users WHERE id=$1', [id]))
        .rows[0];
      if (!user) throw new NotFoundException();
      if ('blocked' in v)
        await c.query(
          'UPDATE auth_users SET blocked=$2 WHERE id=$1 AND deleted_at IS NULL',
          [id, v.blocked],
        );
      else {
        if (
          v.profile !== null &&
          (!user.password_hash ||
            !(
              await c.query('SELECT name FROM admin_profiles WHERE name=$1', [
                v.profile,
              ])
            ).rowCount)
        )
          throw new ConflictException();
        const roles = new Set<string>(user.roles);
        if (v.profile) roles.add('admin');
        else roles.delete('admin');
        if (!roles.size) throw new ConflictException();
        await c.query(
          'UPDATE auth_users SET roles=$2,admin_profile=$3 WHERE id=$1',
          [id, [...roles], v.profile ?? 'admin'],
        );
      }
      await c.query('DELETE FROM auth_sessions WHERE user_id=$1', [id]);
      await c.query(
        'UPDATE auth_challenges SET used_at=now() WHERE user_id=$1 AND used_at IS NULL',
        [id],
      );
      await c.query('DELETE FROM phone_changes WHERE user_id=$1', [id]);
      await c.query(
        "INSERT INTO activity(actor,subject,action,details) VALUES($1,$2,'access',$3)",
        [actor, id, v],
      );
      return { id };
    });
  }
}
