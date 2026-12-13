import { z } from "zod";
import { passwordFields, passwordsMatch, mismatch } from "../../validation";
export const schema = z.object(passwordFields).refine(passwordsMatch, mismatch);
