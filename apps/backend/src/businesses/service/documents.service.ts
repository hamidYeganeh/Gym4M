import {
  Injectable,
  StreamableFile,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import sharp from 'sharp';
import { DatabaseService } from '../../database/service/database.service.js';
import type { Actor } from '../dto/club.dto.js';
@Injectable()
export class DocumentsService {
  constructor(private db: DatabaseService) {}
  async upload(a: Actor, files: { buffer: Buffer }[]) {
    if (!files?.length) throw new BadRequestException();
    const result: { id: string }[] = [];
    for (const file of files) {
      const input = sharp(file.buffer, { limitInputPixels: 24000000 });
      const meta = await input.metadata().catch(() => null);
      if (!meta || !['jpeg', 'png', 'webp'].includes(meta.format))
        throw new BadRequestException();
      const bytes = await input
        .rotate()
        .webp({ quality: 90 })
        .toBuffer()
        .catch(() => null);
      if (!bytes) throw new BadRequestException();
      result.push(
        (
          await this.db
            .database()
            .query(
              'INSERT INTO club_documents(uploader,content) VALUES($1,$2) RETURNING id',
              [a.id, bytes],
            )
        ).rows[0],
      );
    }
    return result;
  }
  async read(a: Actor, id: string) {
    const r = await this.db
      .database()
      .query(
        `SELECT d.content FROM club_documents d LEFT JOIN clubs c ON c.id=d.club WHERE d.id=$1 AND ((d.club IS NULL AND d.uploader=$2) OR (d.club IS NOT NULL AND ($3::boolean OR c.owner=$2 OR EXISTS(SELECT 1 FROM club_managers WHERE club=c.id AND user_id=$2 AND NOT reception_only))))`,
        [id, a.id, a.admin],
      );
    if (!r.rowCount) throw new NotFoundException();
    return new StreamableFile(r.rows[0].content, { type: 'image/webp' });
  }
}
