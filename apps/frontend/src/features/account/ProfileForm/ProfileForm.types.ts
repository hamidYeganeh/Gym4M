import type { z } from "zod";
import type { schema } from "./ProfileForm.schema";
export type Values = z.infer<typeof schema>;
