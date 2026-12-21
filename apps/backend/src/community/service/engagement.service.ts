import {
  Injectable,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../../database/service/database.service.js';
import { visible } from '../../businesses/service/discovery.service.js';
import { parse } from '../../account/dto/account.dto.js';
import { permissions } from './permissions.js';
import { leadCommand, command, kind, event } from '../dto/engagement.dto.js';
type Role = 'admin' | 'business';
type Command = ReturnType<typeof command.parse>;
const members = `SELECT u.id AS member,trim(concat_ws(' ',u.firstname,u.lastname)) AS name,count(b.admitted_at)::int AS visits,max(b.admitted_at) AS last
FROM auth_users u LEFT JOIN club_bookings b ON b.user_id=u.id AND NOT b.cancelled AND b.hold_until IS NULL AND b.slot IN(SELECT id FROM club_slots WHERE club=$1)
WHERE NOT u.blocked AND u.deleted_at IS NULL AND (b.id IS NOT NULL OR EXISTS(SELECT 1 FROM club_memberships m WHERE m.club=$1 AND m.member=u.id)) GROUP BY u.id`;
const contacts = `WITH members AS (${members}), records AS (SELECT * FROM crm_contacts WHERE club=$1)
SELECT r.id,r.phone,m.member,coalesce(nullif(m.name,''),r.name,'ورزشکار') AS name,m.last,coalesce(m.visits,0) AS visits,coalesce(r.stage,'member') AS stage,r.due::text,
coalesce((SELECT json_agg(json_build_object('note',h.note,'created',h.created,'stage',h.stage,'due',h.due) ORDER BY h.id DESC) FROM crm_history h WHERE h.contact=r.id),'[]') AS history
FROM members m FULL JOIN records r ON r.member=m.member WHERE r.member IS NULL OR m.member IS NOT NULL ORDER BY r.due NULLS LAST,r.updated DESC,m.last DESC`;
const live = `${visible} AND a.state='approved' AND now()>=a.starts AND now()<a.ends`;
@Injectable()
export class EngagementService {
  constructor(private db: DatabaseService) {}
  leads(user: string, body?: unknown) {
    return this.db.transaction(async (c) => {
      if (!(await permissions(c, user)).includes('tickets'))
        throw new ForbiddenException();
      if (body === undefined)
        return (
          await c.query(
            "SELECT id,version,details,history,updated FROM admin_leads WHERE owner=$1 ORDER BY nullif(details->>'due','') NULLS LAST,updated DESC",
            [user],
          )
        ).rows;
      const { id, version, details } = parse(leadCommand, body);
      const result = !id
        ? await c.query(
            'INSERT INTO admin_leads(owner,details) VALUES($1,$2) RETURNING id',
            [user, details],
          )
        : details
          ? await c.query(
              "UPDATE admin_leads SET history=jsonb_build_array(details||jsonb_build_object('at',updated))||history,details=$4,version=version+1,updated=now() WHERE owner=$1 AND id=$2 AND version=$3 RETURNING id",
              [user, id, version, details],
            )
          : await c.query(
              'DELETE FROM admin_leads WHERE owner=$1 AND id=$2 AND version=$3 RETURNING id',
              [user, id, version],
            );
      if (!result.rowCount) throw new ConflictException();
      return result.rows[0];
    });
  }
  private async clubs(
    c: PoolClient,
    role: Role,
    user: string,
    section: string,
    club?: string,
  ) {
    if (
      role === 'admin' &&
      !(await permissions(c, user)).includes(
        section === 'crm' ? 'tickets' : 'content',
      )
    )
      throw new ForbiddenException();
    const { rows } = await c.query(
      "SELECT id,profile->>'name' AS name,status,CASE WHEN $2='ads' THEN (SELECT count(*)::int FROM club_ads a WHERE a.club=clubs.id AND state='pending' AND ends>now()) ELSE 0 END AS pending FROM clubs WHERE status<>'trash' AND ($1::uuid IS NULL OR owner=$1) ORDER BY name,id",
      [role === 'admin' ? null : user, section],
    );
    if (
      club &&
      (!rows.some((x) => x.id === club) ||
        !(
          await c.query(
            "SELECT id FROM clubs WHERE id=$1 AND status<>'trash' AND ($2::uuid IS NULL OR owner=$2) FOR SHARE",
            [club, role === 'admin' ? null : user],
          )
        ).rowCount)
    )
      throw new ForbiddenException();
    return rows;
  }
  read(role: Role, user: string, path: string, club?: string) {
    const section = parse(kind, path);
    return this.db.transaction(async (c) => {
      const clubs = await this.clubs(c, role, user, section, club);
      const id = club ?? clubs[0]?.id;
      if (!id) return { clubs, items: [] };
      const sql =
        section === 'crm'
          ? contacts
          : `SELECT a.club,a.id,a.title,a.copy,a.starts,a.ends,a.state,a.reason,(SELECT coalesce(json_agg(t),'[]') FROM (SELECT day,count(*)::int AS views,count(*) FILTER(WHERE clicked)::int AS clicks FROM ad_reach WHERE ad=a.id AND day>=(now() AT TIME ZONE 'Asia/Tehran')::date-59 GROUP BY day) t) AS daily,count(v.ad)::int AS views,count(v.ad) FILTER(WHERE clicked)::int AS clicks FROM club_ads a LEFT JOIN ad_reach v ON a.id=v.ad WHERE a.club=ANY($1::uuid[]) GROUP BY a.id ORDER BY a.created DESC`;
      return {
        clubs,
        items: (
          await c.query(sql, [
            section === 'ads'
              ? role === 'admin' && !club
                ? clubs.map((x) => x.id)
                : [id]
              : id,
          ])
        ).rows,
      };
    });
  }
  save(role: Role, user: string, input: unknown) {
    const v = parse(command, input);
    return this.db.transaction(async (c) => {
      await this.clubs(
        c,
        role,
        user,
        v.action === 'contact' ? 'crm' : 'ads',
        v.club,
      );
      if (v.action === 'contact') return this.contact(c, user, v);
      if (v.action === 'ad') {
        if (Date.parse(v.ends) <= Math.max(Date.now(), Date.parse(v.starts)))
          throw new BadRequestException();
        return (
          await c.query(
            'INSERT INTO club_ads(club,title,copy,starts,ends) VALUES($1,$2,$3,$4,$5) RETURNING id',
            [v.club, v.title, v.copy, v.starts, v.ends],
          )
        ).rows[0];
      }
      const review = v.state === 'approved' || v.state === 'rejected';
      if (review && role !== 'admin') throw new ForbiddenException();
      if (v.state === 'rejected' && !v.reason) throw new BadRequestException();
      const previous =
        v.state === 'paused'
          ? 'approved'
          : v.state === 'pending'
            ? 'paused'
            : 'pending';
      const result = await c.query(
        `UPDATE club_ads SET state=$1,reason=$2,reviewer=$3 WHERE id=$4 AND club=$5 AND state=$6 AND ends>now() RETURNING id`,
        [
          v.state,
          v.reason ?? null,
          review ? user : null,
          v.id,
          v.club,
          previous,
        ],
      );
      if (!result.rowCount) throw new ConflictException();
      return result.rows[0];
    });
  }
  private async contact(
    c: PoolClient,
    user: string,
    v: Extract<Command, { action: 'contact' }>,
  ) {
    if (
      v.member &&
      !(
        await c.query('SELECT 1 FROM (' + members + ') m WHERE member=$2', [
          v.club,
          v.member,
        ])
      ).rowCount
    )
      throw new ForbiddenException();
    if (!v.member && !v.contact && (!v.name || !v.phone))
      throw new BadRequestException();
    const result = v.contact
      ? await c.query(
          'UPDATE crm_contacts SET stage=$1,due=$2,updated=now() WHERE club=$3 AND id=$4 AND member IS NOT DISTINCT FROM $5::uuid RETURNING id',
          [v.stage, v.due, v.club, v.contact, v.member ?? null],
        )
      : await c.query(
          'INSERT INTO crm_contacts(club,member,name,phone,stage,due) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING RETURNING id',
          [
            v.club,
            v.member ?? null,
            v.member ? null : v.name,
            v.member ? null : v.phone,
            v.stage,
            v.due,
          ],
        );
    if (!result.rowCount) throw new ConflictException();
    const { id } = result.rows[0];
    await c.query(
      'INSERT INTO crm_history(contact,actor,stage,note,due) VALUES($1,$2,$3,$4,$5)',
      [id, user, v.stage, v.note, v.due],
    );
    return { id };
  }
  async featured() {
    return (
      (
        await this.db
          .database()
          .query(
            `SELECT a.id,a.club,a.title,a.copy,a.ends,c.profile->>'name' AS name FROM club_ads a JOIN clubs c ON c.id=a.club WHERE ${live} ORDER BY random() LIMIT 1`,
          )
      ).rows[0] ?? { id: null }
    );
  }
  async track(user: string, input: unknown) {
    const v = parse(event, input);
    await this.db
      .database()
      .query(
        `INSERT INTO ad_reach(ad,viewer,clicked) SELECT a.id,$1,$2 FROM club_ads a JOIN clubs c ON c.id=a.club WHERE a.id=$3 AND ${live} ON CONFLICT(ad,viewer,day) DO UPDATE SET clicked=ad_reach.clicked OR excluded.clicked`,
        [user, v.clicked, v.ad],
      );
    return { ok: true };
  }
}
