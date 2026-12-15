import type { z } from "zod";
import type { schema } from "./CoachForm.schema";
export type Values = z.infer<typeof schema>;
