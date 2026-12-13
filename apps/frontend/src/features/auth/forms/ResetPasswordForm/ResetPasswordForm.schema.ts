import { z } from "zod";
import {
  code,
  passwordFields,
  passwordsMatch,
  mismatch,
} from "../../validation";
export const schema = z
  .object({ ...passwordFields, code })
  .refine(passwordsMatch, mismatch);
