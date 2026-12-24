import {
  Injectable,
  NotFoundException,
  BadRequestException,
  StreamableFile,
} from '@nestjs/common';
import { DatabaseService } from '../../database/service/database.service.js';
import { MediaService } from '../../media/service/media.service.js';
import { parse } from '../../account/dto/account.dto.js';
import { search, windowQuery } from '../dto/club.dto.js';
export const visible =
  "c.status='active' AND EXISTS(SELECT 1 FROM auth_users u WHERE u.id=c.owner AND NOT u.blocked AND 'business'=ANY(u.roles))";
const publicFields = `c.id,c.profile-'documents'-'documentFiles' AS profile,
 (SELECT json_object_agg(r.id,r.name) FROM resources r
 WHERE (r.owner IS NULL OR r.owner=c.owner) AND r.active AND r.deleted_at IS NULL
 AND (c.profile->'sports' ? r.id::text OR c.profile->'equipment' ? r.id::text OR c.profile->'services' ? r.id::text OR c.profile->'facilities' ? r.id::text)) AS labels,
 (SELECT min(s.price) FROM club_slots s WHERE s.club=c.id AND NOT s.cancelled AND s.starts>now()
 AND s.capacity>(SELECT count(*) FROM current_bookings b WHERE b.slot=s.id AND NOT b.cancelled)) AS "fromPrice"`;
@Injectable()
export class DiscoveryService {
  constructor(
    private db: DatabaseService,
    private media: MediaService,
  ) {}
  async coach(id: string) {
    const rows = (
      await this.db.database().query(
        `SELECT concat_ws(' ',u.firstname,u.lastname) AS name,c.id AS club,c.profile->>'name' AS title,c.profile->>'cover' AS cover,s.id,s.starts,s.ends,s.price,s.capacity
 FROM club_coaches m JOIN auth_users u ON u.id=m.coach JOIN clubs c ON c.id=m.club
 LEFT JOIN club_slots s ON s.club=c.id AND s.coach=m.coach AND NOT s.cancelled AND s.starts>now() AND s.capacity>(SELECT count(*) FROM current_bookings b WHERE b.slot=s.id AND NOT b.cancelled)
 WHERE m.coach=$1 AND NOT u.blocked AND 'coach'=ANY(u.roles) AND ${visible} ORDER BY s.starts LIMIT 200`,
        [id],
      )
    ).rows;
    if (!rows.length) throw new NotFoundException();
    return rows;
  }
  async list(query: unknown) {
    const q = parse(search, query);
    if (q.radius && (q.lat == null || q.lng == null))
      throw new BadRequestException();
    const r = await this.db.database().query(
      `WITH matches AS (SELECT c.id,c.profile FROM clubs c WHERE ${visible}
 AND ($1='' OR strpos(lower(c.profile->>'name'),lower($1))>0)
 AND ($2='' OR c.profile->>'city'=$2) AND ($3='' OR c.profile->>'province'=$3)
 AND ($4='' OR c.profile->'sports' ? $4)
AND ($7::int IS NULL OR EXISTS(SELECT 1 FROM club_slots s WHERE s.club=c.id AND s.price<=$7 AND NOT s.cancelled AND s.starts>now() AND s.capacity>(SELECT count(*) FROM current_bookings WHERE slot=s.id)))
AND ($8='' OR EXISTS(SELECT 1 FROM resources r WHERE r.active AND r.deleted_at IS NULL AND (r.owner IS NULL OR r.owner=c.owner) AND (c.profile->'facilities' ? r.id::text OR c.profile->'equipment' ? r.id::text) AND strpos(r.name,$8)>0))
AND ($9::float IS NULL OR ((c.profile->>'lat') IS NOT NULL AND (c.profile->>'lng') IS NOT NULL AND 6371*acos(least(1,greatest(-1,sin(radians($10::float))*sin(radians((c.profile->>'lat')::float))+cos(radians($10::float))*cos(radians((c.profile->>'lat')::float))*cos(radians((c.profile->>'lng')::float-$11::float)))))<=$9)))
 SELECT (SELECT count(*)::int FROM matches) total,coalesce(json_agg(page),'[]') items FROM (SELECT ${publicFields} FROM clubs c JOIN (SELECT id FROM matches) m ON c.id=m.id ORDER BY c.profile->>'name',c.id LIMIT $5 OFFSET $6) page`,
      [
        q.search ?? '',
        q.city ?? '',
        q.province ?? '',
        q.sport ?? '',
        q.pageSize,
        (q.page - 1) * q.pageSize,
        q.maxPrice ?? null,
        q.facility ?? '',
        q.radius ?? null,
        q.lat ?? null,
        q.lng ?? null,
      ],
    );
    return { ...r.rows[0], page: q.page, pageSize: q.pageSize };
  }
  async detail(id: string) {
    const r = await this.db
      .database()
      .query(
        `SELECT ${publicFields} FROM clubs c WHERE ${visible} AND c.id=$1`,
        [id],
      );
    if (!r.rowCount) throw new NotFoundException();
    return r.rows[0];
  }
  async slots(id: string, query: unknown) {
    const q = parse(windowQuery, query);
    if (q.from && q.to && Date.parse(q.from) >= Date.parse(q.to))
      throw new BadRequestException();
    await this.detail(id);
    return (
      await this.db
        .database()
        .query(
          `SELECT s.id,(SELECT json_build_object('id',u.id,'name',concat_ws(' ',u.firstname,u.lastname)) FROM club_coaches m JOIN auth_users u ON u.id=m.coach WHERE m.club=s.club AND m.coach=s.coach AND NOT u.blocked AND 'coach'=ANY(u.roles)) AS trainer,s.starts,s.ends,s.price,s.capacity,s.capacity-(SELECT count(*)::int FROM current_bookings b WHERE b.slot=s.id AND NOT b.cancelled) AS available FROM club_slots s JOIN clubs c ON c.id=s.club WHERE ${visible} AND s.club=$1 AND NOT s.cancelled AND starts>now() AND starts>=coalesce($2::timestamptz,now()) AND starts<coalesce($3::timestamptz,'infinity') ORDER BY starts`,
          [id, q.from, q.to],
        )
    ).rows;
  }
  async image(
    id: string,
    image: string,
    actor?: { id: string; admin: boolean },
  ) {
    const allowed = actor
      ? '($3::boolean OR c.owner=$4 OR EXISTS(SELECT 1 FROM club_managers WHERE club=c.id AND user_id=$4))'
      : visible;
    const r = await this.db
      .database()
      .query(
        `SELECT m.owner FROM clubs c JOIN media_objects m ON m.id=$2 WHERE c.id=$1 AND ${allowed} AND (m.id::text IN(c.profile->>'cover',c.profile->>'logo') OR c.profile->'gallery' ? m.id::text)`,
        actor ? [id, image, actor.admin, actor.id] : [id, image],
      );
    if (!r.rowCount) throw new NotFoundException();
    const file = await this.media.load(r.rows[0].owner, image, !actor);
    return new StreamableFile(file.bytes, { type: file.type });
  }
}
