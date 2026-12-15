import type { z } from "zod";
import type { schema } from "./OfferForm.schema";
export type Values = z.infer<typeof schema>;
