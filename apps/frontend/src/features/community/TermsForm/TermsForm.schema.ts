import { z } from "zod";
export const schema = z.object({
  commission: z
    .number({ error: "عدد وارد کنید" })
    .int("عدد صحیح وارد کنید")
    .min(0, "حداقل 0")
    .max(10000, "حداکثر 10000"),
  cutoff: z
    .number({ error: "عدد وارد کنید" })
    .int("عدد صحیح وارد کنید")
    .min(0, "حداقل 0")
    .max(10080, "حداکثر 10080"),
  body: z
    .string()
    .trim()
    .min(2, "حداقل دو نویسه وارد کنید")
    .max(1500, "متن طولانی است"),
});
