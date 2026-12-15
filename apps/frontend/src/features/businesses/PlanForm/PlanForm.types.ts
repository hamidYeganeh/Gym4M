import type { z } from "zod";
import type { schema } from "./PlanForm.schema";
export type Fields = z.infer<typeof schema>;
