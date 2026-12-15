import type { z } from "zod";
import type { schema } from "./EntryForm.schema";
export type Values = z.infer<typeof schema>;
