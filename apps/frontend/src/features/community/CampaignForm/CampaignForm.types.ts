import type { z } from "zod";
import type { schema } from "./CampaignForm.schema";
export type Values = z.infer<typeof schema>;
