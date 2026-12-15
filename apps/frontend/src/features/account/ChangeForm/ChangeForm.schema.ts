import { z } from "zod";
import { code } from "@/features/auth/validation";
export const schema = z.object({ oldCode: code, newCode: code });
