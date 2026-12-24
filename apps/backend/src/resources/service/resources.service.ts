import { defaults } from './defaults.js';
import type { PoolClient } from 'pg';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/service/database.service.js';
import { kinds, parse, entry, filters, parents } from '../dto/resource.dto.js';
type Scope = { kind: string; actor: string; owner: string | null };
const columns =
  'id,kind,owner,name,parent AS "parentId",image AS "imageId",fields,active AS "isActive",version,created_at AS "createdAt",updated_at AS "updatedAt",deleted_at AS "deletedAt"';
function view({ fields, ...row }: Record<string, any>) {
  return { ...fields, ...row };
}
@Injectable()
export class ResourcesService {
  constructor(private db: DatabaseService) {}
  seed(s: Scope, all = false) {
    return this.db.transaction(async (c) => {
      await c.query('LOCK TABLE resources IN SHARE ROW EXCLUSIVE MODE');
      const completed = new Set<string>();
      async function add(kind: string): Promise<number> {
        if (completed.has(kind)) return 0;
        completed.add(kind);
        const rows = defaults(kind);
        const count = parents[kind] ? await add(parents[kind]) : 0;
        if (!rows.length) throw new BadRequestException();
        const result = await c.query(
          `WITH added AS (
INSERT INTO resources(kind,name,parent,owner)
SELECT $1,d.name,p.id,$2 FROM jsonb_to_recordset($3::jsonb) d(name text,parent text)
LEFT JOIN LATERAL (SELECT id FROM resources WHERE kind=$4 AND name=d.parent AND (owner IS NULL OR owner=$2) AND active AND deleted_at IS NULL ORDER BY owner NULLS FIRST,id LIMIT 1) p ON true
WHERE (d.parent IS NULL OR p.id IS NOT NULL) AND NOT EXISTS(SELECT FROM resources r WHERE r.kind=$1 AND r.name=d.name AND (r.owner IS NULL OR r.owner=$2) AND (r.parent IS NULL OR r.parent=p.id))
ON CONFLICT DO NOTHING RETURNING *)
INSERT INTO resource_events(resource_id,actor,action,record) SELECT id,$5,'seed',to_jsonb(added) FROM added`,
          [kind, s.owner, JSON.stringify(rows), parents[kind] ?? null, s.actor],
        );
        const linked = await c.query(
          `WITH updated AS (
UPDATE resources r SET parent=p.id,updated_at=now(),version=r.version+1 FROM jsonb_to_recordset($3::jsonb) d(name text,parent text)
JOIN resources p ON p.kind=$4 AND p.name=d.parent AND p.owner IS NOT DISTINCT FROM $2 AND p.deleted_at IS NULL AND p.active
WHERE r.kind=$1 AND r.owner IS NOT DISTINCT FROM $2 AND r.name=d.name AND r.parent IS NULL AND r.deleted_at IS NULL
AND NOT EXISTS(SELECT 1 FROM resources existing WHERE existing.kind=r.kind AND existing.parent=p.id AND existing.name=r.name AND existing.owner IS NOT DISTINCT FROM r.owner)
RETURNING r.*)
INSERT INTO resource_events(resource_id,actor,action,record) SELECT id,$5,'link',to_jsonb(updated) FROM updated`,
          [kind, s.owner, JSON.stringify(rows), parents[kind] ?? null, s.actor],
        );
        const missing = await c.query(
          `SELECT d.name FROM jsonb_to_recordset($3::jsonb) d(name text,parent text)
WHERE NOT EXISTS(SELECT 1 FROM resources r LEFT JOIN resources p ON p.id=r.parent WHERE r.kind=$1 AND r.name=d.name AND (r.owner IS NULL OR r.owner=$2) AND (d.parent IS NULL OR (p.kind=$4 AND p.name=d.parent)))`,
          [kind, s.owner, JSON.stringify(rows), parents[kind] ?? null],
        );
        if (missing.rowCount)
          throw new ConflictException('Missing resource links: ' + kind);
        return count + (result.rowCount ?? 0) + (linked.rowCount ?? 0);
      }
      let count = 0;
      for (const kind of all ? kinds : [s.kind]) count += await add(kind);
      return { count };
    });
  }
  async list(s: Scope, q: object) {
    const f = parse(filters, q);
    const where =
      ' FROM resources WHERE kind=$1 AND (owner IS NULL OR owner=$2) AND (deleted_at IS NOT NULL)=$3 AND ($4::uuid IS NULL OR parent=$4) AND ($5::boolean IS NULL OR active=$5) AND strpos(lower(name||fields::text),lower($6))>0';
    const args = [
      s.kind,
      s.owner,
      f.trash === 'true',
      f.parentId ?? f.provinceId,
      f.isActive,
      f.search,
    ];
    const order = {
      name: 'name',
      isActive: 'active',
      createdAt: 'created_at',
      sortOrder: "(fields->>'sortOrder')::int",
    }[f.sortBy];
    const db = this.db.database();
    const total = (await db.query('SELECT count(*)::int AS n' + where, args))
      .rows[0].n;
    const result = await db.query(
      'SELECT ' +
        columns +
        where +
        ' ORDER BY ' +
        order +
        ' ' +
        f.sortOrder +
        ',id LIMIT $7 OFFSET $8',
      [...args, f.pageSize, (f.page - 1) * f.pageSize],
    );
    return {
      data: result.rows.map(view),
      meta: {
        total,
        page: f.page,
        pageSize: f.pageSize,
        totalPages: Math.ceil(total / f.pageSize),
      },
    };
  }
  async detail(s: Scope, id: string, sub = '') {
    const db = this.db.database();
    const row = (
      await db.query(
        'SELECT ' +
          columns +
          ' FROM resources WHERE id=$1 AND kind=$2 AND (owner IS NULL OR owner=$3)',
        [id, s.kind, s.owner],
      )
    ).rows[0];
    if (!row) throw new NotFoundException();
    if (sub === 'history')
      return (
        await db.query(
          'SELECT action,record,created_at FROM resource_events WHERE resource_id=$1 ORDER BY event_id DESC',
          [id],
        )
      ).rows;
    if (sub === 'dependencies')
      return (
        await db.query(
          'SELECT id,kind,name FROM resources WHERE parent=$1 AND (owner IS NULL OR owner=$2)',
          [id, s.owner],
        )
      ).rows;
    const children = await db.query(
      'SELECT id,kind,name,active AS "isActive",owner,created_at AS "createdAt" FROM resources WHERE parent=$1 AND (owner IS NULL OR owner=$2) AND deleted_at IS NULL ORDER BY name,id',
      [id, s.owner],
    );
    const parent = row.parentId
      ? (
          await db.query(
            'SELECT id,kind,name FROM resources WHERE id=$1 AND (owner IS NULL OR owner=$2) AND deleted_at IS NULL',
            [row.parentId, s.owner],
          )
        ).rows[0]
      : null;
    return { ...view(row), parent, children: children.rows };
  }
  async importRows(s: Scope, rows: object[]) {
    return this.db.transaction(async (c) => {
      const data = [];
      for (const row of rows)
        data.push(await this.apply(c, s, 'create', undefined, row));
      return data;
    });
  }
  async batch(s: Scope, action: string, ids: string[]) {
    if (new Set(ids).size !== ids.length) throw new BadRequestException();
    return this.db.transaction(async (c) => {
      const result = [];
      for (const [sortOrder, id] of ids.entries())
        result.push(
          await this.apply(
            c,
            s,
            action,
            id,
            action === 'update' ? { sortOrder } : {},
          ),
        );
      return result;
    });
  }
  async write(s: Scope, action: string, id?: string, body: unknown = {}) {
    return this.db.transaction((c) => this.apply(c, s, action, id, body));
  }
  private async apply(
    c: PoolClient,
    s: Scope,
    action: string,
    id: string | undefined,
    body: unknown,
  ) {
    const { name, parentId, imageId, isActive, version, ...fields } = parse(
      entry,
      body,
    );
    try {
      await c.query('LOCK TABLE resources IN SHARE ROW EXCLUSIVE MODE');
      const old = id
        ? (
            await c.query(
              'SELECT * FROM resources WHERE id=$1 AND kind=$2 AND owner IS NOT DISTINCT FROM $3',
              [id, s.kind, s.owner],
            )
          ).rows[0]
        : null;
      if (id && !old) throw new NotFoundException();
      if (
        id &&
        (!!old.deleted_at !== ['restore', 'hard-delete'].includes(action) ||
          (version !== undefined && version !== old.version))
      )
        throw new ConflictException();
      const parent = parentId === undefined ? old?.parent : parentId;
      const image = imageId === undefined ? old?.image : imageId;
      const active =
        action === 'activate'
          ? true
          : action === 'deactivate'
            ? false
            : (isActive ?? old?.active ?? true);
      const coords = { ...old?.fields, ...fields };
      if ((coords.latitude == null) !== (coords.longitude == null))
        throw new BadRequestException('Coordinates must be supplied together');
      if (
        (coords.latitude != null || coords.longitude != null) &&
        !s.kind.startsWith('locations/')
      )
        throw new BadRequestException();
      if (!name && !old) throw new BadRequestException();
      if (!parent && parents[s.kind]) throw new BadRequestException();
      if (
        parent &&
        (parent !== old?.parent || active || action === 'restore') &&
        !['delete', 'hard-delete', 'deactivate'].includes(action) &&
        !(
          await c.query(
            'SELECT id FROM resources WHERE id=$1 AND kind=$2 AND (owner IS NULL OR owner=$3) AND deleted_at IS NULL AND active',
            [parent, parents[s.kind], s.owner],
          )
        ).rowCount
      )
        throw new BadRequestException();
      if (
        image &&
        action !== 'hard-delete' &&
        !(
          await c.query(
            'SELECT id FROM media_objects WHERE id=$1 AND (owner IS NULL OR owner=$2) AND deleted_at IS NULL FOR SHARE',
            [image, s.owner],
          )
        ).rowCount
      )
        throw new BadRequestException();
      if (
        id &&
        action !== 'hard-delete' &&
        (action === 'delete' || action === 'restore' || active !== old.active)
      ) {
        const operation =
          action === 'delete' || action === 'restore'
            ? action
            : active
              ? 'activate'
              : 'deactivate';
        const descendants = await c.query(
          `WITH RECURSIVE tree AS (
          SELECT id FROM resources WHERE parent=$1 UNION SELECT r.id FROM resources r JOIN tree t ON t.id=r.parent)
          SELECT r.id,r.owner,r.active,r.deleted_at,r.fields FROM resources r JOIN tree t ON t.id=r.id`,
          [id],
        );
        if (descendants.rows.some((r) => r.owner !== s.owner))
          throw new ConflictException();
        for (const child of descendants.rows) {
          const fields = { ...child.fields };
          if (operation === 'delete' && !child.deleted_at)
            fields.deletedByParent = id;
          else if (operation === 'restore' && fields.deletedByParent === id)
            delete fields.deletedByParent;
          else if (
            operation === 'deactivate' &&
            child.active &&
            !child.deleted_at
          )
            fields.disabledByParent = id;
          else if (operation === 'activate' && fields.disabledByParent === id)
            delete fields.disabledByParent;
          else continue;
          await c.query(
            `WITH changed AS (UPDATE resources SET fields=$2,active=CASE WHEN $3='activate' THEN true WHEN $3='deactivate' THEN false ELSE active END,deleted_at=CASE WHEN $3='delete' THEN now() WHEN $3='restore' THEN NULL ELSE deleted_at END,version=version+1,updated_at=now() WHERE id=$1 RETURNING *)
          INSERT INTO resource_events(resource_id,actor,action,record) SELECT id,$4,$3,to_jsonb(changed) FROM changed`,
            [child.id, fields, operation, s.actor],
          );
        }
      }
      const args = [
        name ?? old?.name,
        parent,
        image,
        { ...old?.fields, ...fields },
        active,
      ];
      const result =
        action === 'hard-delete'
          ? await c.query(
              'DELETE FROM resources WHERE id=$1 RETURNING ' + columns,
              [id],
            )
          : id
            ? await c.query(
                'UPDATE resources SET name=$1,parent=$2,image=$3,fields=$4,active=$5,deleted_at=$6,updated_at=now(),version=version+1 WHERE id=$7 RETURNING ' +
                  columns,
                [...args, action === 'delete' ? new Date() : null, id],
              )
            : await c.query(
                'INSERT INTO resources(name,parent,image,fields,active,kind,owner) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING ' +
                  columns,
                [...args, s.kind, s.owner],
              );
      const row = result.rows[0];
      await c.query(
        'INSERT INTO resource_events(resource_id,actor,action,record) VALUES($1,$2,$3,$4)',
        [row.id, s.actor, action, view(row)],
      );
      return view(row);
    } catch (e) {
      if (['23505', '23503'].includes((e as { code: string }).code))
        throw new ConflictException();
      throw e;
    }
  }
}
