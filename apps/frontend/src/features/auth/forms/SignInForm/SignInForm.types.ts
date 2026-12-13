import type { z } from "zod";
import type { schema } from "./SignInForm.schema";
import type { AuthRole } from "@repo/api/auth/auth.dto";
export type SignInValues = z.infer<ReturnType<typeof schema>>;
export type SignInFormProps = { role: AuthRole };
