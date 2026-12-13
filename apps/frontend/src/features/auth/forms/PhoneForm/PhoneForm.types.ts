import type { z } from "zod";
import type { schema } from "./PhoneForm.schema";
import type { Phone } from "@repo/api/auth/auth.dto";
export type PhoneValues = z.infer<typeof schema>;
export type PhoneFormProps = {
  onRequest: (phone: Phone) => void;
  pending: boolean;
  error: unknown;
};
