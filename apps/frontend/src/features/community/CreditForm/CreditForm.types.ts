import type { z } from "zod";
import type { schema } from "./CreditForm.schema";
export type Values = z.infer<typeof schema>;
