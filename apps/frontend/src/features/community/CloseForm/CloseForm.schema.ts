import { z } from "zod";
export const schema = z.object({ day: z.iso.date("روز را انتخاب کنید") });
