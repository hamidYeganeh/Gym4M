import type { z } from "zod";
import type { schema } from "./ReceiptForm.schema";
export type Fields = z.infer<typeof schema>;
