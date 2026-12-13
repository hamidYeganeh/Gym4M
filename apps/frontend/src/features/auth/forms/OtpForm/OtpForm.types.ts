import type { z } from "zod";
import type { schema } from "./OtpForm.schema";

export type OtpValues = z.infer<typeof schema>;
export type OtpFormProps = {
  challengeId: string;
  resending: boolean;
  resend: () => void;
  seconds: number;
};
