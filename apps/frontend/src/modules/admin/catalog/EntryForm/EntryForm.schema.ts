import { z } from "zod";
import { parent } from "../config";
export const schema = z
  .object({
    kind: z.string(),
    title: z.string().trim().min(1, "عنوان را بنویسید").max(100),
    aliases: z.string(),
    icon: z.string().max(60),
    position: z.number().int().min(0).max(999999),
    active: z.boolean(),
    parents: z.array(z.string()),
    attributes: z.record(
      z.string(),
      z.union([z.string(), z.number(), z.boolean()]),
    ),
  })
  .superRefine((v, c) => {
    const fail = (message: string) =>
      c.addIssue({ code: "custom", path: ["title"], message });
    if (parent[v.kind] && !v.parents.length) fail("گزینه مرتبط را انتخاب کنید");
    const a = v.attributes;
    if (
      v.kind === "amenity" &&
      (a.access === "paid" ? Number(a.fee) <= 0 : a.fee !== 0)
    )
      fail("فقط برای امکانات پولی هزینه مثبت وارد کنید");
    if (
      v.kind === "admission" &&
      (Number(a.minAge) > Number(a.maxAge) || Number(a.maxAge) > 120)
    )
      fail("بازه سنی معتبر نیست");
  });
