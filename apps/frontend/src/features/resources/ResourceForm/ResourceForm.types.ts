import type { z } from "zod";
import type { schema } from "./ResourceForm.schema";
export type Values = z.infer<typeof schema>;
