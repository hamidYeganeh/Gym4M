import type { z } from "zod";
import type { schema } from "./ClubForm.schema";
export type Fields = z.infer<typeof schema>;
