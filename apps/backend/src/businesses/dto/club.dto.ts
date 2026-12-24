import { z } from 'zod';
const short = z.string().trim().max(120);
const ids = z.array(z.uuid()).max(60);
export const profile = z.strictObject({
  name: short.min(1),
  type: z.string().trim().max(1000),
  phone: short,
  phones: z.array(short.min(1)).max(10).optional(),
  branchIds: ids.optional(),
  description: z.string().trim().max(3000),
  province: short,
  city: short,
  district: short,
  neighborhood: short,
  address: z.string().trim().max(500),
  lat: z.number().min(-90).max(90).nullable(),
  lng: z.number().min(-180).max(180).nullable(),
  sports: ids,
  facilities: ids,
  equipment: ids,
  services: ids,
  branches: z
    .array(z.strictObject({ name: short.min(1), address: short.min(1) }))
    .max(50),
  hours: z
    .array(
      z
        .strictObject({
          open: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
          close: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
          closed: z.boolean(),
        })
        .refine((v) => v.closed || v.open < v.close),
    )
    .length(7),
  holidays: short,
  logo: z.uuid().nullable(),
  cover: z.uuid().nullable(),
  gallery: ids,
  documents: ids,
  documentFiles: z.record(z.uuid(), z.uuid()).optional(),
});
export const input = z.strictObject({
  profile,
  owner: z.uuid().optional(),
  managers: ids.optional(),
  version: z.number().int().positive().optional(),
});
export const decision = z.strictObject({
  action: z.enum([
    'submit',
    'approve',
    'revise',
    'reject',
    'suspend',
    'activate',
    'delete',
    'restore',
  ]),
  reason: z.string().trim().max(1000).default(''),
  version: z.number().int().positive(),
});
export const slot = z
  .strictObject({
    starts: z.iso.datetime({ offset: true }),
    ends: z.iso.datetime({ offset: true }),
    capacity: z.number().int().min(1).max(10000),
    price: z.number().int().min(0).max(2000000000),
  })
  .refine(
    (v) =>
      Date.parse(v.starts) > Date.now() &&
      Date.parse(v.ends) > Date.parse(v.starts),
  );
export const search = z.strictObject({
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  facility: short.optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radius: z.coerce.number().min(1).max(500).optional(),
  search: short.optional(),
  city: short.optional(),
  province: short.optional(),
  sport: z.uuid().optional(),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export const windowQuery = z.strictObject({
  from: z.iso.datetime({ offset: true }).optional(),
  to: z.iso.datetime({ offset: true }).optional(),
});
export type Actor = { id: string; admin: boolean };
export type Profile = z.infer<typeof profile>;
export type Club = {
  id: string;
  owner: string;
  profile: Profile;
  status: string;
  version: number;
};
