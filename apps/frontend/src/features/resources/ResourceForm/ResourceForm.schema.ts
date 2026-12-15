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
});

export const forResource = (kind: string) =>
  schema.refine(
    (v) =>
      !kind.startsWith("locations/") ||
      kind === "locations/province" ||
      !!v.parentId,
    { path: ["parentId"], message: "محدوده بالادست را انتخاب کنید" },
  );
