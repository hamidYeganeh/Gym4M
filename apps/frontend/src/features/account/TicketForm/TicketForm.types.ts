import type { z } from "zod";
import type { schema } from "./TicketForm.schema";
export type Values = z.infer<typeof schema>;
