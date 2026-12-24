import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/service/database.service.js';
import type { UsersQuery, ProfileInput } from '../dto/users.dto.js';
const profile =
  'id,firstname,lastname,username,phone_number AS "phoneNumber",roles,deleted_at AS deleted,city,email,blocked,avatar_id AS "avatarId"';
const sortFields = new Map([
  ['name', 'lastname'],
  ['city', 'city'],
  ['blocked', 'blocked'],
  ['email', 'email'],
  ['phoneNumber', '"phoneNumber"'],
]);
@Injectable()
export class UsersService {
  constructor(private readonly db: DatabaseService) {}
  async permissions(actor: string) {
    return (
      await this.db
        .database()
        .query(
          'SELECT permissions FROM admin_profiles p JOIN auth_users u ON u.admin_profile=p.name WHERE u.id=$1',
          [actor],
        )
    ).rows[0].permissions as string[];
  }
  async list({
    term,
    role,
    pageSize,
    offset,
    status,
    sort,
    descending,
  }: UsersQuery) {
    const order =
      (sortFields.get(sort) ?? 'lastname') +
      (descending ? ' DESC' : ' ASC') +
      ',firstname,id';
    const result = await this.db.database().query(
      `
 WITH matches AS (
 SELECT ${profile} FROM auth_users
 WHERE ($1='' OR strpos(lower(concat_ws(' ',firstname,lastname,username,email,city)),lower($1))>0
 OR strpos(phone_number,$1)>0 OR strpos('0'||substr(phone_number,4),$1)>0)
 AND ($2='' OR $2=ANY(roles)) AND (($5='trash' AND deleted_at IS NOT NULL) OR ($5<>'trash' AND deleted_at IS NULL AND ($5='' OR blocked=($5='blocked'))))
 ), page AS (SELECT * FROM matches ORDER BY ${order} LIMIT $3 OFFSET $4)
 SELECT (SELECT count(*)::int FROM matches) AS total,coalesce(json_agg(page ORDER BY ${order}),'[]') AS items FROM page
 `,
      [term, role, pageSize, offset, status],
    );
    return result.rows[0];
  }
  async details(id: string) {
    const result = await this.db.database().query(
      `SELECT ${profile},country,address,city_resource AS "cityId",latitude,longitude,postal_code AS "postalCode",tags,to_char(birthdate,'YYYY-MM-DD') AS birthdate,
 ARRAY(SELECT json_build_object('id',c.id,'name',c.profile->>'name') FROM clubs c WHERE c.owner=$1 OR EXISTS(SELECT 1 FROM club_managers m WHERE m.club=c.id AND m.user_id=$1)) AS clubs,
 ARRAY(SELECT json_build_object('name',c.profile->>'name','date',s.starts,'cancelled',b.cancelled,'price',s.price,'payment',b.payment) FROM booking_status b JOIN club_slots s ON s.id=b.slot JOIN clubs c ON c.id=s.club WHERE b.user_id=$1 ORDER BY s.starts DESC) AS bookings,
 ARRAY(SELECT json_build_object('device',device,'portal',audience,'date',created_at) FROM auth_sessions WHERE user_id=$1 AND expires_at>now()) AS sessions,
 (SELECT max(created_at) FROM activity WHERE actor=$1 AND action='login') AS "lastLogin",
 ARRAY(SELECT json_build_object('action',action,'date',created_at) FROM activity WHERE subject=$1 OR actor=$1 ORDER BY created_at DESC,id DESC LIMIT 100) AS events
 FROM auth_users WHERE id=$1`,
      [id],
    );
    if (!result.rowCount) throw new NotFoundException();
    return result.rows[0];
  }
  async action(actor: string, id: string, action: string) {
    return this.db.transaction(async (c) => {
      const r = await c.query(
        'SELECT roles,deleted_at FROM auth_users WHERE id=$1 FOR UPDATE',
        [id],
      );
      const target = r.rows[0];
      if (!target) throw new NotFoundException();
      if (
        actor === id ||
        target.roles.includes('admin') ||
        !!target.deleted_at !== (action === 'restore')
      )
        throw new ConflictException();
      if (action === 'delete')
        await c.query(
          'UPDATE auth_users SET prior_blocked=blocked,blocked=true,deleted_at=now() WHERE id=$1',
          [id],
        );
      else if (action === 'restore')
        await c.query(
          'UPDATE auth_users SET deleted_at=null,blocked=prior_blocked WHERE id=$1',
          [id],
        );
      else if (action !== 'revoke')
        await c.query('UPDATE auth_users SET blocked=$2 WHERE id=$1', [
          id,
          action === 'block',
        ]);
      await c.query('DELETE FROM auth_sessions WHERE user_id=$1', [id]);
      await c.query('DELETE FROM auth_challenges WHERE user_id=$1', [id]);
      await c.query('DELETE FROM phone_changes WHERE user_id=$1', [id]);
      await c.query(
        "INSERT INTO activity(actor,subject,action,details) VALUES($1,$2,$3,'{}')",
        [actor, id, 'user-' + action],
      );
      return { id };
    });
  }
  async save(actor: string, v: ProfileInput, id?: string) {
    return this.db.transaction(async (client) => {
      let city = v.city;
      if (v.cityId) {
        const r = await client.query(
          "SELECT name FROM resources WHERE id=$1 AND kind='locations/city' AND active AND deleted_at IS NULL AND owner IS NULL FOR SHARE",
          [v.cityId],
        );
        if (!r.rowCount) throw new BadRequestException();
        city = r.rows[0].name;
      }
      const values = [
        v.firstname,
        v.lastname,
        v.email,
        city,
        v.country,
        v.address,
        v.postalCode,
        v.tags,
        v.avatarId,
        v.phoneNumber,
        v.cityId ?? null,
      ];
      if (v.avatarId) {
        const image = await client.query(
          "SELECT 1 FROM media_objects WHERE id=$1 AND owner IS NULL AND deleted_at IS NULL AND mime LIKE 'image/%'",
          [v.avatarId],
        );
        if (!image.rowCount) throw new BadRequestException();
      }
      const result = id
        ? await client.query<{ id: string }>(
            `UPDATE auth_users SET firstname=$1,lastname=$2,email=$3,city=$4,country=$5,address=$6,postal_code=$7,tags=$8,avatar_id=$9,city_resource=$11 WHERE deleted_at IS NULL AND phone_number=$10 AND id=$12 RETURNING id`,
            [...values, id],
          )
        : await client.query<{ id: string }>(
            `INSERT INTO auth_users(firstname,lastname,email,city,country,address,postal_code,tags,avatar_id,phone_number,city_resource,roles) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,ARRAY['user']) ON CONFLICT(phone_number) DO NOTHING RETURNING id`,
            values,
          );
      const saved = result.rows[0];
      if (!saved) throw new ConflictException();
      if (v.latitude !== undefined || v.longitude !== undefined) {
        if ((v.latitude == null) !== (v.longitude == null))
          throw new BadRequestException();
        await client.query(
          'UPDATE auth_users SET latitude=$2,longitude=$3 WHERE id=$1',
          [saved.id, v.latitude, v.longitude],
        );
      }
      await client.query(
        "INSERT INTO activity(actor,subject,action,details) VALUES($1,$2,$3,'{}')",
        [actor, saved.id, id ? 'user-update' : 'user-create'],
      );
      return saved;
    });
  }
}
