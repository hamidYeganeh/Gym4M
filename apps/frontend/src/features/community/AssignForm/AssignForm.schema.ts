import { z } from "zod";
export const schema = z.object({
  id: z
    .string()
    .trim()
    .min(2, "حداقل دو نویسه وارد کنید")
    .max(90, "متن طولانی است"),
  coach: z
    .string()
    .trim()
    .min(2, "حداقل دو نویسه وارد کنید")
    .max(90, "متن طولانی است"),
});
