import type { z } from "zod";
import type { schema } from "./RoleForm.schema";
export type Values = z.infer<typeof schema>;
