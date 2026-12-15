import type { z } from "zod";
import type { schema } from "./SlotForm.schema";
export type Fields = z.infer<typeof schema>;
