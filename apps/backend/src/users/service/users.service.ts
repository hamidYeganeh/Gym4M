import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/service/database.service.js';
import type { UsersQuery } from '../dto/users.dto.js';
const profile =
  'id,firstname,lastname,username,phone_number AS "phoneNumber",roles';
@Injectable()
export class UsersService {
  constructor(private readonly db: DatabaseService) {}
  async list({ term, role, pageSize, offset }: UsersQuery) {
    const result = await this.db.database().query(
      `
 WITH matches AS (
 SELECT ${profile} FROM auth_users
 WHERE ($1='' OR strpos(lower(concat_ws(' ',firstname,lastname,username)),lower($1))>0
 OR strpos(phone_number,$1)>0 OR strpos('0'||substr(phone_number,4),$1)>0)
 AND ($2='' OR $2=ANY(roles))
 ), page AS (SELECT * FROM matches ORDER BY lastname,firstname,id LIMIT $3 OFFSET $4)
 SELECT (SELECT count(*)::int FROM matches) AS total,coalesce(json_agg(page ORDER BY lastname,firstname,id),'[]') AS items FROM page
 `,
      [term, role, pageSize, offset],
    );
    return result.rows[0];
  }
  async details(id: string) {
    const result = await this.db
      .database()
      .query(
        `SELECT ${profile},to_char(birthdate,'YYYY-MM-DD') AS birthdate FROM auth_users WHERE id=$1`,
        [id],
      );
    if (!result.rowCount) throw new NotFoundException();
    return result.rows[0];
  }
}
