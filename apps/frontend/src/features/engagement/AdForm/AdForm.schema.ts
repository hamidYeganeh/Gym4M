import { z } from "zod";
export const schema = z
  .object({
    title: z.string().trim().min(2, "عنوان را وارد کنید").max(64),
    copy: z.string().trim().min(2, "متن آگهی را وارد کنید").max(180),
    starts: z.string().min(1, "شروع را تعیین کنید"),
    ends: z.string().min(1, "پایان را تعیین کنید"),
  })
  .refine(
    (v) => Date.parse(v.ends) > Math.max(Date.now(), Date.parse(v.starts)),
    { path: ["ends"], message: "پایان باید بعد از شروع و زمان فعلی باشد" },
  );
