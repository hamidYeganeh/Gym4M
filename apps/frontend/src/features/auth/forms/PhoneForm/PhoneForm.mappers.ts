import type { Phone } from "@repo/api/auth/auth.dto";
import type { PhoneValues } from "./PhoneForm.types";
export function toPayload({ phone }: PhoneValues): Phone {
  return { phoneNumber: phone };
}
