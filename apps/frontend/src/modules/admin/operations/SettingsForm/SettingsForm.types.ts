import type { schema } from "./SettingsForm.schema";
import type { z } from "zod";
export type Values = z.infer<typeof schema>;
