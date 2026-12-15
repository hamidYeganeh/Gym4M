import type { z } from "zod";
import type { schema } from "./ChangeForm.schema";
export type Values = z.infer<typeof schema>;
