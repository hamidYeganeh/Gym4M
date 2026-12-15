import type { z } from "zod";
import type { schema } from "./RejectForm.schema";
import type { Command } from "@repo/api/engagement/engagement.dto";
export type Values = z.infer<typeof schema>;
export type Payload = Extract<Command, { action: "status" }>;
export type Props = {
  club: string;
  busy: boolean;
  save: (v: Payload) => void;
  id: string;
};
