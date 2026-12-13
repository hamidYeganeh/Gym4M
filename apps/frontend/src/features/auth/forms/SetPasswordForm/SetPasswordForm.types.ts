import type { z } from "zod";
import type { schema } from "./SetPasswordForm.schema";

export type SetPasswordValues = z.infer<typeof schema>;
