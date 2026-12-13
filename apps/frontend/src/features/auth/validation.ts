import { z } from "zod";
import { messages as t } from "./messages";
const normalizeDigits = (s: string) =>
  s
    .trim()
    .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (d) =>
      String(d.charCodeAt(0) & 15),
    );

export const phone = z
  .string()
  .transform(normalizeDigits)
  .pipe(z.string().regex(/^(?:0|\+98)?9\d{9}$/, t.invalidPhone));
export const code = z
  .string()
  .transform(normalizeDigits)
  .pipe(z.string().regex(/^\d{6}$/, t.invalidCode));
export const passwordFields = {
  password: z.string().min(12, t.length).max(128, t.length),
  confirm: z.string(),
};
export const passwordsMatch = ({
  password,
  confirm,
}: {
  password: string;
  confirm: string;
}) => password === confirm;
export const mismatch = { message: t.match, path: ["confirm"] };
