import {
  Injectable,
  ForbiddenException,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../../database/service/database.service.js';
import { parse } from '../../account/dto/account.dto.js';
import {
  input,
  decision,
  type Club,
  type Actor,
  type Profile,
} from '../dto/club.dto.js';
const transitions: Record<string, [string[], string]> = {
  submit: [['draft', 'revision', 'rejected'], 'pending'],
  approve: [['pending'], 'active'],
  reject: [['pending'], 'rejected'],
  revise: [['pending'], 'revision'],
  suspend: [['active'], 'suspended'],
  activate: [['suspended'], 'active'],
  delete: [
    ['draft', 'active', 'pending', 'suspended', 'rejected', 'revision'],
    'trash',
  ],
  restore: [['trash'], 'draft'],
};
const clubScope = (includeReception: boolean) =>
  `($1::boolean OR c.owner=$2 OR EXISTS(SELECT 1 FROM club_managers m WHERE m.club=c.id AND m.user_id=$2 ${includeReception ? '' : 'AND NOT m.reception_only'}))`;
const scope = clubScope(true);
const managementScope = clubScope(false);
@Injectable()
export class ClubsService {
  constructor(private db: DatabaseService) {}
  async get(a: Actor, id: string, tx?: PoolClient, reception = false) {
    const r = await (tx ?? this.db.database()).query<Club>(
      'SELECT c.* FROM clubs c WHERE ' +
        (tx && !reception ? managementScope : scope) +
        ' AND c.id=$3' +
        (tx ? ' FOR UPDATE' : ''),
      [a.admin, a.id, id],
    );
    if (!r.rows[0]) throw new NotFoundException();
    return r.rows[0];
  }
  async list(a: Actor) {
    return (
      await this.db.database().query(
        `SELECT c.id,c.owner,c.status,c.version, ARRAY(SELECT concat_ws(' ',t.firstname,t.lastname) FROM club_coaches cc JOIN auth_users t ON t.id=cc.coach WHERE cc.club=c.id AND NOT t.blocked) AS coaches,
 (SELECT json_build_object('capacity',coalesce(sum(s.capacity),0),'used',coalesce(sum(n.used),0),'admitted',coalesce(sum(n.admitted),0))
 FROM club_slots s CROSS JOIN LATERAL (
 SELECT count(*) AS used,count(b.admitted_at) AS admitted FROM club_bookings b WHERE b.slot=s.id AND NOT b.cancelled AND (b.hold_until IS NULL OR b.hold_until>now())
 ) n WHERE s.club=c.id AND NOT s.cancelled AND (s.starts AT TIME ZONE 'Asia/Tehran')::date=(now() AT TIME ZONE 'Asia/Tehran')::date) AS today,c.profile-'documents'-'documentFiles' AS profile,concat_ws(' ',u.firstname,u.lastname) AS "ownerName",
 (SELECT count(*)::int FROM club_slots s WHERE s.club=c.id AND NOT cancelled AND starts>now()) AS slots,
 (SELECT count(*)::int FROM club_slots s JOIN current_bookings b ON b.slot=s.id WHERE s.club=c.id AND NOT s.cancelled AND NOT b.cancelled) AS bookings
 FROM clubs c JOIN auth_users u ON u.id=c.owner WHERE ${scope} ORDER BY c.updated_at DESC`,
        [a.admin, a.id],
      )
    ).rows;
  }
  async report(a: Actor) {
    return (
      await this.db
        .database()
        .query(
          `SELECT b.id,b.created_at AS date, c.id AS "clubId",c.profile->>'name' AS club,c.profile->>'province' AS province,c.profile->>'city' AS city,concat_ws(' ',u.firstname,u.lastname) AS customer,coalesce(actual.payable,s.price) AS amount,b.cancelled FROM booking_status b JOIN club_bookings actual ON actual.id=b.id JOIN auth_users u ON u.id=b.user_id JOIN club_slots s ON s.id=b.slot JOIN clubs c ON c.id=s.club WHERE ${managementScope} AND b.payment IN ('paid','settled','free','legacy','refunded','refund_due') AND b.created_at>=now()-interval '61 days' ORDER BY b.created_at DESC`,
          [a.admin, a.id],
        )
    ).rows;
  }
  async options(a: Actor) {
    return (
      await this.db
        .database()
        .query(
          'SELECT id,name,kind,parent FROM resources WHERE active AND deleted_at IS NULL AND (owner IS NULL OR owner=$1) ORDER BY name',
          [a.admin ? null : a.id],
        )
    ).rows;
  }
  async details(a: Actor, id: string) {
    const club = await this.get(a, id);
    const db = this.db.database();
    const members = (
      await db.query(
        "SELECT id,coalesce((SELECT reception_only FROM club_managers WHERE user_id=auth_users.id AND club=$2),false) AS reception,concat_ws(' ',firstname,lastname) AS name FROM auth_users WHERE id=$1 OR id IN(SELECT user_id FROM club_managers WHERE club=$2)",
        [club.owner, id],
      )
    ).rows;
    const events = (
      await db.query(
        "SELECT action,reason,created_at AS date,concat_ws(' ',firstname,lastname) AS actor FROM club_events e JOIN auth_users u ON u.id=e.actor WHERE club=$1 ORDER BY e.id DESC",
        [id],
      )
    ).rows;
    const slots = (
      await db.query(
        'SELECT s.*, (SELECT count(*)::int FROM current_bookings WHERE slot=s.id AND NOT cancelled) AS booked FROM club_slots s WHERE club=$1 ORDER BY starts DESC',
        [id],
      )
    ).rows;
    const bookings = (
      await db.query(
        "SELECT b.id,b.payment,b.cancelled,s.starts,s.ends,coalesce(cb.payable,s.price) AS price,cb.admitted_at AS admitted,cb.desk_agent IS NOT NULL AS desk,CASE WHEN NOT b.cancelled AND cb.admitted_at IS NULL AND s.ends>now() AND b.payment IN ('paid','free','legacy') THEN cb.ticket END AS ticket,concat_ws(' ',u.firstname,u.lastname) AS name FROM booking_status b JOIN club_bookings cb ON cb.id=b.id JOIN club_slots s ON s.id=b.slot JOIN auth_users u ON u.id=b.user_id WHERE s.club=$1 ORDER BY b.created_at DESC",
        [id],
      )
    ).rows;
    const canManage =
      a.admin ||
      club.owner === a.id ||
      members.some((m) => m.id === a.id && !m.reception);
    if (!canManage) {
      club.profile.documents = [];
      delete club.profile.documentFiles;
    }
    return {
      ...club,
      asOf: new Date(),
      members,
      events: canManage ? events : [],
      slots,
      bookings,
      canManage,
    };
  }
  private async audit(
    c: PoolClient,
    actor: string,
    club: string,
    action: string,
    reason = '',
  ) {
    await c.query(
      'INSERT INTO club_events(actor,club,action,reason) VALUES($1,$2,$3,$4)',
      [actor, club, action, reason],
    );
    await c.query(
      "INSERT INTO activity(actor,action,details) VALUES($1,$2,jsonb_build_object('club',$3::text))",
      [actor, 'club-' + action, club],
    );
  }
  private async validate(c: PoolClient, p: Profile, a: Actor, old?: Profile) {
    const kinds = {
      sports: 'sports/disciplines',
      equipment: 'equipment/items',
      facilities: 'facilities/amenities',
      services: 'facilities/service-types',
    };
    for (const key of Object.keys(kinds) as (keyof typeof kinds)[]) {
      const ids = p[key].filter((id) => !old?.[key].includes(id));
      if (
        ids.length &&
        (
          await c.query(
            'SELECT id FROM resources WHERE id=ANY($1::uuid[]) AND active AND deleted_at IS NULL AND kind=$2 AND (owner IS NULL OR owner=$3)',
            [ids, kinds[key], a.admin ? null : a.id],
          )
        ).rowCount !== ids.length
      )
        throw new BadRequestException();
    }
    const assets = (v: Profile) =>
      [v.logo, v.cover, ...v.gallery].filter(Boolean);
    const images = [...new Set(assets(p))].filter(
      (id) => !old || !assets(old).includes(id),
    );
    if (
      images.length &&
      (
        await c.query(
          'SELECT id FROM media_objects WHERE id=ANY($1::uuid[]) AND owner IS NOT DISTINCT FROM $2::uuid AND deleted_at IS NULL',
          [images, a.admin ? null : a.id],
        )
      ).rowCount !== images.length
    )
      throw new BadRequestException();
    if (
      old &&
      [p.logo, p.cover, ...p.gallery].some(
        (id) => id && old.documents.includes(id),
      )
    )
      throw new BadRequestException();
    if (
      [p.logo, p.cover, ...p.gallery].some(
        (id) => id && p.documents.includes(id),
      )
    )
      throw new BadRequestException();
  }
  async save(a: Actor, body: unknown, id?: string) {
    const v = parse(input, body);
    return this.db.transaction(async (c) => {
      const old = id ? await this.get(a, id, c) : undefined;
      if (
        old &&
        (old.version !== v.version ||
          ['trash', 'suspended'].includes(old.status))
      )
        throw new ConflictException();
      if (!a.admin && (v.owner || v.managers)) throw new ForbiddenException();
      const owner = a.admin
        ? (v.owner ?? old?.owner)
        : a.id === old?.owner
          ? a.id
          : (old?.owner ?? a.id);
      if (!owner) throw new BadRequestException();
      const branches = v.profile.branchIds ?? [];
      if (branches.length) {
        const valid = await c.query(
          "SELECT id FROM clubs WHERE owner=$1 AND id=ANY($2::uuid[]) AND status<>'trash' FOR SHARE",
          [owner, branches],
        );
        if (valid.rowCount !== branches.length || (id && branches.includes(id)))
          throw new BadRequestException();
      }
      const people = [...new Set([owner, ...(v.managers ?? [])])];
      if (
        (
          await c.query(
            "SELECT id FROM auth_users WHERE id=ANY($1::uuid[]) AND NOT blocked AND 'business'=ANY(roles)",
            [people],
          )
        ).rowCount !== people.length
      )
        throw new BadRequestException();
      const files = Object.values(v.profile.documentFiles ?? {});
      if (
        files.some((file) => !v.profile.documents.includes(file)) ||
        new Set(files).size !== files.length
      )
        throw new BadRequestException();
      await this.validate(c, v.profile, a, old?.profile);
      const saved = id
        ? await c.query(
            "UPDATE clubs SET profile=$1,owner=$2,status='draft',version=version+1,updated_at=now() WHERE id=$3 RETURNING id",
            [v.profile, owner, id],
          )
        : await c.query(
            'INSERT INTO clubs(profile,owner) VALUES($1,$2) RETURNING id',
            [v.profile, owner],
          );
      const club = saved.rows[0].id as string;

      const documents = [...new Set(v.profile.documents)];
      if (documents.length) {
        const linked = await c.query(
          'UPDATE club_documents SET club=$1 WHERE id=ANY($2::uuid[]) AND (club=$1 OR (club IS NULL AND uploader=$3))',
          [club, documents, a.id],
        );
        if (linked.rowCount !== documents.length)
          throw new BadRequestException();
      }
      await c.query(
        'DELETE FROM club_documents WHERE club=$1 AND NOT(id=ANY($2::uuid[]))',
        [club, documents],
      );
      if (a.admin && v.managers) {
        await c.query(
          'DELETE FROM club_managers WHERE club=$1 AND NOT (user_id=ANY($2::uuid[]))',
          [club, v.managers],
        );
        for (const member of people.slice(1))
          await c.query(
            'INSERT INTO club_managers(club,user_id) VALUES($1,$2) ON CONFLICT DO NOTHING',
            [club, member],
          );
      }
      await this.audit(c, a.id, club, id ? 'edit' : 'create');
      return { id: club };
    });
  }
  async change(a: Actor, id: string, body: unknown) {
    const { version, action, reason } = parse(decision, body);
    if (!a.admin && action !== 'submit') throw new ForbiddenException();
    return this.db.transaction(async (c) => {
      const club = await this.get(a, id, c);
      const [allowed, status] = transitions[action];
      if (!allowed.includes(club.status) || version !== club.version)
        throw new ConflictException();
      const p = club.profile;
      if (action === 'submit' || action === 'approve') {
        const required = await c.query(
          "SELECT id FROM resources WHERE kind='admissions/business-documents' AND owner IS NULL AND active AND deleted_at IS NULL",
        );
        if (
          required.rows.some(
            ({ id }) => !p.documents.includes(p.documentFiles?.[id] ?? ''),
          )
        )
          throw new BadRequestException();
      }
      if (
        action === 'submit' &&
        (!p.phone ||
          !p.city ||
          !p.province ||
          !p.address ||
          p.lat === null ||
          p.lng === null ||
          !p.sports.length)
      )
        throw new BadRequestException();
      if (['suspend', 'reject', 'revise'].includes(action) && !reason)
        throw new BadRequestException();
      await c.query(
        'UPDATE clubs SET status=$1,version=version+1,updated_at=now() WHERE id=$2',
        [status, id],
      );
      await this.audit(c, a.id, id, action, reason);
      if (
        a.admin &&
        ['approve', 'reject', 'revise', 'suspend', 'activate'].includes(action)
      ) {
        const messages: Record<string, string> = {
          approve: 'باشگاه تأیید شد و امکان ثبت سانس دارید.',
          reject: 'درخواست باشگاه رد شد.',
          revise: 'اطلاعات باشگاه نیاز به اصلاح دارد.',
          suspend: 'فعالیت باشگاه تعلیق شد.',
          activate: 'باشگاه دوباره فعال شد.',
        };
        await c.query(
          'INSERT INTO club_alerts(user_id,message,business) VALUES($1,$2,true)',
          [
            club.owner,
            [p.name, messages[action], reason].filter(Boolean).join(' • '),
          ],
        );
      }
      return { id };
    });
  }
}
