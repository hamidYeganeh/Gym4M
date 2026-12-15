import { ConflictException } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { z } from 'zod';
import { parse } from '../../account/dto/account.dto.js';
const selection = z.strictObject({
  code: z.string().trim().toUpperCase().max(24).optional(),
  membership: z.uuid().optional(),
});
export async function quote(
  c: PoolClient,
  club: string,
  user: string,
  price: number,
  starts: Date,
  body: unknown,
) {
  const v = parse(selection, body ?? {});
  if (v.code && v.membership) throw new ConflictException();
  let promotion: string | null = null;
  if (v.membership) {
    if (price === 0) throw new ConflictException();
    const pass = await c.query(
      'UPDATE club_memberships SET remaining=remaining-1 WHERE club=$1 AND member=$2 AND id=$3 AND expires>$4 AND (remaining IS NULL OR remaining>0)',
      [club, user, v.membership, starts],
    );
    if (!pass.rowCount) throw new ConflictException();
    price = 0;
  }
  if (v.code) {
    const {
      rows: [offer],
    } = await c.query(
      'SELECT id,percent FROM club_promotions WHERE code=$1 AND (club=$2 OR club IS NULL) AND active AND expires>now() FOR SHARE',
      [v.code, club],
    );
    if (!offer || !price) throw new ConflictException();
    promotion = offer.id;
    price = Math.max(1, Math.round((price * (100 - offer.percent)) / 100));
  }
  return { price, promotion, membership: v.membership ?? null };
}
