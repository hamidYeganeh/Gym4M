import type { z } from "zod";
import type { schema } from "./MediaForm.schema";
export type Values = z.infer<typeof schema>;
