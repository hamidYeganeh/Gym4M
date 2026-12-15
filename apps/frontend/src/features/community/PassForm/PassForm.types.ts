import type { z } from "zod";
import type { schema } from "./PassForm.schema";
export type Values = z.infer<typeof schema>;
