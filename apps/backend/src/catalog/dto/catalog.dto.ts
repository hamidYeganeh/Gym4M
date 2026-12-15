import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';
const label = z.string().trim().min(1).max(100);
const plain = z.strictObject({});
const fields = {
  province: plain,
  city: plain,
  district: plain,
  neighborhood: plain,
  market: z.strictObject({ sales: z.boolean() }),
  venueType: plain,
  sport: plain,
  space: plain,
  service: plain,
  model: z.strictObject({ mode: z.enum(['exclusive', 'capacity']) }),
  group: plain,
  equipment: z.strictObject({
    unit: label,
    count: z.int().nonnegative().max(1000000),
    state: z.enum(['ready', 'repair', 'offline']),
  }),
  amenity: z
    .strictObject({
      access: z.enum(['free', 'paid', 'absent', 'unknown']),
      fee: z.int().nonnegative(),
    })
    .refine((a) => (a.access === 'paid' ? a.fee > 0 : a.fee === 0)),
  admission: z
    .strictObject({
      audience: label,
      minAge: z.int().min(0),
      maxAge: z.int().max(120),
      level: label,
      documents: label,
      gear: label,
      mandatory: z.boolean(),
    })
    .refine((a) => a.minAge <= a.maxAge),
  ...Object.fromEntries(
    ['cancellation', 'rejection', 'closure', 'ticket', 'message'].map((k) => [
      k,
      z.strictObject({ text: z.string().trim().min(1).max(4000) }),
    ]),
  ),
};
const parentKind: Record<string, string> = {
  city: 'province',
  district: 'city',
  neighborhood: 'district',
  market: 'city',
  sport: 'venueType',
  space: 'sport',
  service: 'space',
  model: 'service',
  equipment: 'group',
};
const schema = z.strictObject({
  kind: label,
  title: label,
  aliases: z.array(label).max(50),
  position: z.int().min(0).max(999999),
  icon: z.string().trim().max(60),
  active: z.boolean(),
  parents: z.array(z.uuid()).max(50),
  attributes: z.record(z.string(), z.unknown()),
  version: z.int().positive().optional(),
});
export function parseEntry(body: unknown) {
  const result = schema.safeParse(body);
  if (!result.success) throw new BadRequestException();
  const entry = result.data;
  const validators: Record<string, z.ZodType> = fields;
  if (
    !Object.hasOwn(validators, entry.kind) ||
    !validators[entry.kind].safeParse(entry.attributes).success
  )
    throw new BadRequestException();
  const parent = parentKind[entry.kind];
  const n = entry.parents.length;
  if (
    new Set(entry.parents).size !== n ||
    (parent ? !n : !!n) ||
    (n > 1 && !['sport', 'space', 'service', 'model'].includes(entry.kind))
  )
    throw new BadRequestException();
  return { ...entry, parents: entry.parents.sort(), parent };
}
