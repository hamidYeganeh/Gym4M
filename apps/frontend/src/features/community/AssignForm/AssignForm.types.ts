import type { z } from "zod";
import type { schema } from "./AssignForm.schema";
export type Values = z.infer<typeof schema>;
