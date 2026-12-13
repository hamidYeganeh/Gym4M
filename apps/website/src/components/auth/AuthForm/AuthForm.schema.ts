import { z } from "zod";
import { normalizeDigits } from "./AuthForm.mappers";
import type { AuthMessages } from "./AuthForm.types";
const mobile = /^(?:0|\+98)?9\d{9}$/;
export const authFields = z.object({
  phone: z.string(),
  code: z.string(),
  password: z.string(),
  confirm: z.string(),
});
export function createAuthSchema(
  t: AuthMessages,
  {
    askPhone,
    admin,
    verify,
    login,
    create,
  }: {
    askPhone: boolean;
    admin: boolean;
    verify: boolean;
    login: boolean;
    create: boolean;
  },
) {
  return authFields.superRefine((v, ctx) => {
    const issue = (field: keyof typeof v, message: string) =>
      ctx.addIssue({ code: "custom", path: [field], message });
    if (
      askPhone &&
      !mobile.test(normalizeDigits(v.phone)) &&
      !(admin && /^[a-z][a-z0-9._-]{2,63}$/i.test(v.phone.trim()))
    )
      issue("phone", admin ? t.required : t.invalidPhone);
    if (verify && !/^\d{6}$/.test(normalizeDigits(v.code)))
      issue("code", t.invalidCode);
    if (login && (!v.password || v.password.length > 128))
      issue("password", t.invalidPassword);
    if (create && (v.password.length < 12 || v.password.length > 128))
      issue("password", t.length);
    if (create && v.confirm !== v.password) issue("confirm", t.match);
  });
}
