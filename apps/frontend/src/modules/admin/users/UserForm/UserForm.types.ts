import type { z } from "zod";
import type { schema } from "./UserForm.schema";
export type Fields = z.infer<typeof schema>;
