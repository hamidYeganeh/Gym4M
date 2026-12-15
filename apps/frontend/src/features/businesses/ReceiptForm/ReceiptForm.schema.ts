import { z } from "zod";
export const schema = z.object({
  receipt: z
    .string()
    .trim()
    .min(3, "حداقل سه نویسه وارد کنید")
    .max(100, "حداکثر ۱۰۰ نویسه مجاز است"),
});
