import type { z } from "zod";
import type { schema } from "./DecisionForm.schema";
export type Values = z.infer<typeof schema>;
