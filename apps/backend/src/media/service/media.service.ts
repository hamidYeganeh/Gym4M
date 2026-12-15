import { StorageService } from '../../storage/service/storage.service.js';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { z } from 'zod';
import { DatabaseService } from '../../database/service/database.service.js';
export type Upload = { buffer: Buffer; originalname: string };
type Owner = string | null;
const columns =
  'id,name,mime,size,description,created_at AS "createdAt",deleted_at AS "deletedAt",owner,checksum';
@Injectable()
export class MediaService {
  constructor(
    private db: DatabaseService,
    private storage: StorageService,
  ) {}
  async save(owner: Owner, file: Upload) {
    const image = sharp(file.buffer, { limitInputPixels: 24000000 });
    const meta = await image.metadata().catch(() => null);
    if (!meta || !['png', 'jpeg', 'webp'].includes(meta.format))
      throw new BadRequestException();
    const bytes = await image
      .rotate()
      .webp({ quality: 88 })
      .toBuffer()
      .catch(() => null);
    if (!bytes) throw new BadRequestException();
    const hash = createHash('sha256').update(bytes).digest('hex');
    const { key, content } = await this.storage.store(bytes);
    let saved;
    try {
      saved = (
        await this.db
          .database()
          .query(
            "INSERT INTO media_objects(owner,name,mime,size,checksum,content,object_key) VALUES($1,$2,'image/webp',$3,$4,$5,$6) ON CONFLICT(owner,checksum) WHERE deleted_at IS NULL DO UPDATE SET checksum=excluded.checksum RETURNING object_key," +
              columns,
            [
              owner,
              file.originalname.slice(0, 200),
              bytes.length,
              hash,
              content,
              key,
            ],
          )
      ).rows[0];
    } finally {
      if (key && saved?.object_key !== key) await this.storage.remove(key);
    }
    delete saved.object_key;
    return saved;
  }
  async list(owner: Owner, trash: boolean) {
    return (
      await this.db
        .database()
        .query(
          'SELECT ' +
            columns +
            ' FROM media_objects WHERE (owner IS NULL OR owner=$1) AND (deleted_at IS NOT NULL)=$2 ORDER BY created_at DESC',
          [owner, trash],
        )
    ).rows;
  }
  async get(owner: Owner, id: string) {
    const row = (
      await this.db
        .database()
        .query(
          'SELECT ' +
            columns +
            ' FROM media_objects WHERE id=$1 AND (owner IS NULL OR owner=$2)',
          [id, owner],
        )
    ).rows[0];
    if (!row) throw new NotFoundException();
    return row;
  }
  async usage(owner: Owner, id: string) {
    await this.get(owner, id);
    return (
      await this.db
        .database()
        .query(
          'SELECT id,name,kind FROM resources WHERE image=$1 AND (owner IS NULL OR owner=$2)',
          [id, owner],
        )
    ).rows;
  }
  async load(owner: Owner, id: string, preview: boolean) {
    const file = (
      await this.db
        .database()
        .query(
          'SELECT object_key,content,mime FROM media_objects WHERE id=$1 AND (owner IS NULL OR owner=$2) AND deleted_at IS NULL',
          [id, owner],
        )
    ).rows[0];
    if (!file) throw new NotFoundException();
    if (file.object_key)
      file.content = await this.storage.read(file.object_key);
    return {
      type: file.mime as string,
      bytes: preview
        ? await sharp(file.content)
            .resize(480, 480, { fit: 'inside', withoutEnlargement: true })
            .toBuffer()
        : (file.content as Buffer),
    };
  }
  async signed(owner: Owner, id: string) {
    const row = (
      await this.db
        .database()
        .query(
          'SELECT object_key FROM media_objects WHERE id=$1 AND (owner IS NULL OR owner=$2) AND deleted_at IS NULL',
          [id, owner],
        )
    ).rows[0];
    if (!row?.object_key) throw new NotFoundException();
    return { url: await this.storage.sign(row.object_key), expiresIn: 900 };
  }
  async change(owner: Owner, id: string, action: string, b?: unknown) {
    try {
      return await this.db
        .transaction(async (c) => {
          const row = (
            await c.query(
              'SELECT deleted_at,object_key FROM media_objects WHERE id=$1 AND owner IS NOT DISTINCT FROM $2 FOR UPDATE',
              [id, owner],
            )
          ).rows[0];
          if (!row) throw new NotFoundException();
          if (!!row.deleted_at !== ['restore', 'purge'].includes(action))
            throw new ConflictException();
          if (action === 'edit') {
            const parsed = z
              .object({ description: z.string().max(3000) })
              .safeParse(b);
            if (!parsed.success) throw new BadRequestException();
            await c.query(
              'UPDATE media_objects SET description=$2 WHERE id=$1',
              [id, parsed.data.description],
            );
          } else {
            if (
              (
                await c.query(
                  "SELECT id FROM resources WHERE image=$1 UNION ALL SELECT id FROM auth_users WHERE avatar_id=$1 UNION ALL SELECT id FROM clubs WHERE profile->>'logo'=$1::uuid::text OR profile->>'cover'=$1::uuid::text OR profile->'gallery' ? $1::uuid::text",
                  [id],
                )
              ).rowCount
            )
              throw new ConflictException();
            await c.query(
              action === 'purge'
                ? 'DELETE FROM media_objects WHERE id=$1'
                : 'UPDATE media_objects SET deleted_at=$2 WHERE id=$1',
              action === 'purge'
                ? [id]
                : [id, action === 'restore' ? null : new Date()],
            );
          }
          return { id, key: action === 'purge' ? row.object_key : null };
        })
        .then(async (r) => {
          if (r.key) await this.storage.remove(r.key);
          return { id: r.id };
        });
    } catch (e) {
      if ((e as { code: string }).code === '23505')
        throw new ConflictException();
      throw e;
    }
  }
}
