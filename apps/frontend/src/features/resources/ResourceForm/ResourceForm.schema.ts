import { resourceParents } from "@repo/api/resources/resources.dto";
import { z } from "zod";
export const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "نام الزامی است")
    .max(150, "نام حداکثر ۱۵۰ نویسه است"),
  description: z.string().max(3000),
  iconName: z.string().max(100),
  icon: z.string().max(10000),
  imageId: z.string(),
  parentId: z.string(),
  latitude: z.string().optional(),
  longitude: z.string().optional(),
});

export const forResource = (kind: string) =>
  schema
    .refine(
      (v) =>
        !kind.startsWith("locations/") ||
        (!v.latitude && !v.longitude) ||
        Boolean(
          v.latitude &&
          v.longitude &&
          Math.abs(Number(v.latitude)) <= 90 &&
          Math.abs(Number(v.longitude)) <= 180,
        ),
      {
        path: ["latitude"],
        message: "عرض و طول جغرافیایی را با هم و در بازه معتبر وارد کنید",
      },
    )
    .refine((v) => !resourceParents[kind] || !!v.parentId, {
      path: ["parentId"],
      message: "گزینه والد را انتخاب کنید",
    });
