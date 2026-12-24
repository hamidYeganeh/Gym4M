import { z } from "zod";
const text = z.string().trim().max(120, "حداکثر ۱۲۰ نویسه");
const ids = z.array(z.uuid()).max(60);
const required = text.min(1, "این فیلد الزامی است");
export const schema = z.object({
  name: required,
  type: z.string().max(1000),
  description: z.string().max(3000),
  phones: z
    .array(
      z.object({
        number: z
          .string()
          .trim()
          .regex(
            /^(?:[+]?[0-9۰-۹٠-٩][0-9۰-۹٠-٩ -]{5,19})?$/,
            "شماره تماس معتبر وارد کنید",
          ),
      }),
    )
    .min(1)
    .max(10),
  branchIds: ids,
  province: text,
  city: text,
  district: text,
  neighborhood: text,
  address: z.string().max(500),
  lat: z.number().min(-90).max(90).nullable(),
  lng: z.number().min(-180).max(180).nullable(),
  sports: ids,
  services: ids,
  facilities: ids,
  equipment: ids,
  branches: z.array(z.object({ name: required, address: required })).max(50),
  hours: z
    .array(
      z
        .object({
          open: z.iso.time(),
          close: z.iso.time(),
          closed: z.boolean(),
        })
        .refine(
          (h) => h.closed || h.close > h.open,
          "ساعت پایان را بررسی کنید",
        ),
    )
    .length(7),
  holidays: text,
  logo: z.uuid().nullable(),
  cover: z.uuid().nullable(),
  gallery: ids,
  documents: ids,
  documentFiles: z.record(z.uuid(), z.uuid()),
  owner: z.string(),
  managers: ids,
});
