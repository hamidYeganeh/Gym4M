import type { z } from "zod";
import type { schema } from "./TermsForm.schema";
export type Values = z.infer<typeof schema>;
