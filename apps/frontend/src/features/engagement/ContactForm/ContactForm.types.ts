import type { z } from "zod";
import type { existing } from "./ContactForm.schema";
import type { Command, Contact } from "@repo/api/engagement/engagement.dto";
export type Values = z.infer<typeof existing>;
export type Payload = Extract<Command, { action: "contact" }>;
export type Props = {
  club: string;
  busy: boolean;
  save: (v: Payload) => void;
  record?: Contact;
};
