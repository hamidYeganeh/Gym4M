import { z } from 'zod';
const body = z.string().trim().min(2).max(1500),
  club = z.uuid(),
  id = z.uuid(),
  phone = z
    .string()
    .regex(/^09\d{9}$/)
    .transform((s) => '+98' + s.slice(1)),
  days = z.number().int().min(1).max(730);
const discount = {
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,24}$/),
  percent: z.number().int().min(1).max(99),
  days,
};
const ticket = z.strictObject({
  action: z.literal('ticket'),
  kind: z.enum(['support', 'payment', 'abuse']),
  body,
});
export const athlete = z.discriminatedUnion('action', [
  ticket,
  z.strictObject({
    action: z.literal('review'),
    club,
    body,
    stars: z.number().int().min(1).max(5),
  }),
  z.strictObject({ action: z.literal('wallet'), id }),
]);
export const plan = z.strictObject({
  action: z.literal('plan'),
  club,
  member: id,
  body,
});
export const business = z.discriminatedUnion('action', [
  ticket,
  z.strictObject({ action: z.literal('coach'), club, phone }),
  z.strictObject({ action: z.literal('remove'), club, id }),
  z.strictObject({ action: z.literal('assign'), club, id, coach: z.uuid() }),
  z.strictObject({
    action: z.literal('pass'),
    club,
    phone,
    days,
    count: z.number().int().min(0).max(999),
    label: body.max(80),
  }),
  z.strictObject({ action: z.literal('offer'), club, ...discount }),
  z.strictObject({ action: z.literal('disable'), club, id }),
  z.strictObject({ action: z.literal('reply'), club, id, body }),
  z.strictObject({ action: z.literal('close'), club, day: z.iso.date() }),
  z.strictObject({ action: z.literal('open'), club, day: z.iso.date() }),
  z.strictObject({
    action: z.literal('price'),
    club,
    start: z.number().int().min(0).max(23),
    end: z.number().int().min(1).max(24),
    price: z.number().int().min(0).max(100000000),
  }),
]);
export const admin = z.discriminatedUnion('action', [
  z.strictObject({
    action: z.literal('grant'),
    id,
    scopes: z
      .array(
        z.enum([
          'tickets',
          'reviews',
          'terms',
          'discount',
          'content',
          'credit',
        ]),
      )
      .max(6),
  }),
  z.strictObject({
    action: z.literal('terms'),
    club,
    commission: z.number().int().min(0).max(10000),
    cutoff: z.number().int().min(0).max(10080),
    body,
  }),
  z.strictObject({
    action: z.literal('editOffer'),
    id,
    code: discount.code,
    percent: discount.percent,
    expires: z.iso.datetime(),
    active: z.boolean(),
  }),
  z.strictObject({ action: z.literal('deleteOffer'), id }),
  z.strictObject({
    action: z.literal('reviewStatus'),
    id,
    status: z.enum(['pending', 'approved', 'rejected']),
  }),
  z.strictObject({ action: z.literal('campaign'), club:id.optional(), ...discount }),
  z.strictObject({ action: z.literal('disable'), id }),
  z.strictObject({ action: z.literal('answer'), id, body }),
  z.strictObject({ action: z.literal('moderate'), id, hidden: z.boolean() }),
  z.strictObject({
    action: z.literal('publish'),
    id: id.optional(),
    title: body.max(90),
    body,
  }),
  z.strictObject({ action: z.literal('archive'), id }),
  z.strictObject({
    action: z.literal('credit'),
    phone,
    amount: z.number().int().positive().max(100000000),
    receipt: body.max(80),
  }),
]);
