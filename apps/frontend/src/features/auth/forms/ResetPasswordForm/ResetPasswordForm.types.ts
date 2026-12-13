import type { z } from "zod";
import type { schema } from "./ResetPasswordForm.schema";
import type { AuthRole } from "@repo/api/auth/auth.dto";
export type ResetPasswordValues = z.infer<typeof schema>;
export type ResetPasswordFormProps = { role: AuthRole; challengeId: string };
