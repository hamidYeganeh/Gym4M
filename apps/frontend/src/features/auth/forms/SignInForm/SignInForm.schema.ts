import { z } from "zod";
import { phone } from "../../validation";
import { messages as t } from "../../messages";
const username = z
  .string()
  .trim()
  .regex(/^[a-z][a-z0-9._-]{2,63}$/i, t.required);
export const schema = (admin: boolean) =>
  z.object({
    identifier: admin
      ? z.union([username, phone], { error: t.required })
      : phone,
    password: z.string().min(1, t.invalidPassword).max(128, t.invalidPassword),
  });
