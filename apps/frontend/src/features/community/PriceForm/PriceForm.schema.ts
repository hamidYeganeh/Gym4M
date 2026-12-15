import { z } from "zod";
export const schema = z
  .object({
    start: z
      .number({ error: "عدد وارد کنید" })
      .int("عدد صحیح وارد کنید")
      .min(0, "حداقل 0")
      .max(23, "حداکثر 23"),
    end: z
      .number({ error: "عدد وارد کنید" })
      .int("عدد صحیح وارد کنید")
      .min(1, "حداقل 1")
      .max(24, "حداکثر 24"),
    price: z
      .number({ error: "عدد وارد کنید" })
      .int("عدد صحیح وارد کنید")
      .min(0, "حداقل 0")
      .max(100000000, "حداکثر 100000000"),
  })
  .refine((v) => v.end > v.start, {
    path: ["end"],
    message: "پایان باید بعد از شروع باشد",
  });
