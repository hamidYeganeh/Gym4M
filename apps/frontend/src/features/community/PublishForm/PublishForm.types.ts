import type { z } from "zod";
import type { schema } from "./PublishForm.schema";
export type Values = z.infer<typeof schema>;
