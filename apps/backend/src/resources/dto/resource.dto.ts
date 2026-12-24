import { z } from 'zod';
import { BadRequestException } from '@nestjs/common';
export const kinds = new Set([
  'locations/province',
  'locations/city',
  'locations/districts',
  'locations/neighborhoods',
  'locations/service-areas',
  'sports/categories',
  'sports/disciplines',
  'sports/levels',
  'sports/specialties',
  'sports/attributes',
  'facilities/types',
  'facilities/space-types',
  'facilities/service-types',
  'facilities/amenity-categories',
  'facilities/amenities',
  'facilities/accessibility',
  'equipment/categories',
  'equipment/items',
  'equipment/brands',
  'equipment/units',
  'equipment/statuses',
  'admissions/genders',
  'admissions/age-groups',
  'admissions/requirements',
  'admissions/documents',
  'admissions/business-documents',
  'coaching/coach-documents',
  'admissions/restrictions',
  'booking/models',
  'booking/session-types',
  'booking/cancellation-policies',
  'booking/cancellation-reasons',
  'booking/closure-reasons',
  'coaching/specialties',
  'coaching/certificates',
  'coaching/experience-levels',
  'coaching/collaboration-types',
  'coaching/training-methods',
  'operations/rejection-reasons',
  'operations/ticket-categories',
  'operations/ticket-priorities',
  'operations/report-reasons',
  'operations/notification-templates',
]);
export const parents: Record<string, string> = {
  'locations/city': 'locations/province',
  'locations/districts': 'locations/city',
  'locations/neighborhoods': 'locations/districts',
  'locations/service-areas': 'locations/city',
  'sports/disciplines': 'sports/categories',
  'equipment/items': 'equipment/categories',
  'facilities/amenities': 'facilities/amenity-categories',
};
export function parse<T>(schema: z.ZodType<T>, v: unknown) {
  const r = schema.safeParse(v);
  if (!r.success) throw new BadRequestException();
  return r.data;
}
export const uuid = z.uuid();
export const entry = z
  .strictObject({
    name: z.string().trim().min(1).max(150),
    parentId: uuid.nullable(),
    imageId: uuid.nullable(),
    description: z.string().max(3000).nullable(),
    iconName: z.string().max(100).nullable(),
    icon: z
      .string()
      .max(10000)
      .regex(
        /^<svg viewBox="0 0 [0-9]+ [0-9]+">(<path d="[MmLlHhVvCcSsQqTtAaZz0-9., -]+"\/>)+<\/svg>$/,
      )
      .nullable(),
    sortOrder: z.int().min(0),
    aliases: z.array(z.string().max(100)).max(50),
    code: z.string().max(80).nullable(),
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
    isServiceAvailable: z.boolean(),
    version: z.int().positive(),
    isActive: z.boolean(),
  })
  .partial();
export const filters = z.object({
  page: z.coerce.number().int().positive().max(100000).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(25),
  search: z.string().max(150).default(''),
  parentId: uuid.optional(),
  provinceId: uuid.optional(),
  isActive: z.enum(['true', 'false']).optional(),
  trash: z.enum(['true', 'false']).optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  sortBy: z
    .enum(['name', 'createdAt', 'sortOrder', 'isActive'])
    .default('name'),
});
