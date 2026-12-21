import type { Pool, PoolClient } from 'pg';
export const required = {
  grant: 'access',
  terms: 'terms',
  reviewStatus: 'reviews',
  editOffer: 'discount',
  deleteOffer: 'discount',
  campaign: 'discount',
  disable: 'discount',
  answer: 'tickets',
  moderate: 'reviews',
  publish: 'content',
  archive: 'content',
  credit: 'credit',
};
const defaults: Record<string, string[]> = {
  super: [
    'tickets',
    'reviews',
    'terms',
    'discount',
    'content',
    'credit',
    'access',
  ],
  admin: ['tickets', 'reviews', 'content', 'discount'],
  finance: ['terms', 'credit'],
  support: ['tickets'],
  moderator: ['reviews'],
  content: ['content'],
};
export async function permissions(
  c: Pool | PoolClient,
  id: string,
): Promise<string[]> {
  const {
    rows: [u],
  } = await c.query(
    "SELECT admin_profile,scopes FROM auth_users LEFT JOIN community_grants ON staff=id WHERE id=$1 AND NOT blocked AND 'admin'=ANY(roles)",
    [id],
  );
  if (!u) return [];
  if (u.admin_profile === 'super') return defaults.super;
  return u.scopes ?? defaults[u.admin_profile] ?? [];
}
