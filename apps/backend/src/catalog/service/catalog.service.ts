import {
  ConflictException,
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/service/database.service.js';
import { parseEntry } from '../dto/catalog.dto.js';
@Injectable()
export class CatalogService {
  constructor(private readonly db: DatabaseService) {}
  async list() {
    return (
      await this.db
        .database()
        .query('SELECT * FROM catalog ORDER BY position,title')
    ).rows;
  }
  async history(id: string) {
    return (
      await this.db
        .database()
        .query(
          'SELECT * FROM catalog_versions WHERE id=$1 ORDER BY version DESC',
          [id],
        )
    ).rows;
  }
  async save(actor: string, body: unknown, id?: string) {
    const e = parseEntry(body);
    return this.db.transaction(async (c) => {
      await c.query('LOCK TABLE catalog IN SHARE ROW EXCLUSIVE MODE');
      if (e.parents.length) {
        const check = await c.query(
          'SELECT id FROM catalog WHERE id=ANY($1) AND kind=$2 AND (active OR NOT $3)',
          [e.parents, e.parent, e.active],
        );
        if (check.rowCount !== e.parents.length)
          throw new BadRequestException();
      }
      if (
        id &&
        (
          await c.query(
            'SELECT id FROM catalog WHERE active AND $1=ANY(parents)',
            [id],
          )
        ).rowCount
      ) {
        if (!e.active) throw new ConflictException();
        if (
          ['city', 'district'].includes(e.kind) &&
          !(
            await c.query('SELECT id FROM catalog WHERE id=$1 AND parents=$2', [
              id,
              e.parents,
            ])
          ).rowCount
        )
          throw new ConflictException();
      }
      const args = [
        e.kind,
        e.title,
        [...new Set(e.aliases)].filter((a) => a !== e.title),
        e.icon,
        e.position,
        e.active,
        e.parents,
        e.attributes,
      ];
      try {
        const result = id
          ? await c.query(
              'UPDATE catalog SET title=$2,aliases=$3,icon=$4,position=$5,active=$6,parents=$7,attributes=$8,version=version+1 WHERE id=$9 AND kind=$1 AND version=$10 RETURNING *',
              [...args, id, e.version],
            )
          : await c.query(
              'INSERT INTO catalog(kind,title,aliases,icon,position,active,parents,attributes) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',
              args,
            );
        if (!result.rowCount) throw new ConflictException();
        const row = result.rows[0];
        await c.query(
          'INSERT INTO catalog_versions(id,version,snapshot,actor) SELECT id,version,to_jsonb(catalog),$2 FROM catalog WHERE id=$1',
          [row.id, actor],
        );
        return row;
      } catch (error) {
        if ((error as { code?: string }).code === '23505')
          throw new ConflictException();
        throw error;
      }
    });
  }
}
