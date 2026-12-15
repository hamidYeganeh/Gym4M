import type { z } from "zod";
import type { schema } from "./ReceptionForm.schema";
export type Fields = z.infer<typeof schema>;
