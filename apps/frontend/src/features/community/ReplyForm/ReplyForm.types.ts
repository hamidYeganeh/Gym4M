import type { z } from "zod";
import type { schema } from "./ReplyForm.schema";
export type Values = z.infer<typeof schema>;
