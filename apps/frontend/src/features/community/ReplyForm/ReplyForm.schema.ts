import { z } from "zod";
export const schema = z.object({
  body: z
    .string()
    .trim()
    .min(2, "حداقل دو نویسه وارد کنید")
    .max(1500, "متن طولانی است"),
});
