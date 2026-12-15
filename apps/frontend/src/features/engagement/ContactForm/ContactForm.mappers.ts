import type { Contact } from "@repo/api/engagement/engagement.dto";
import type { Values, Payload } from "./ContactForm.types";
export const payload = (
  v: Values,
  club: string,
  record?: Contact,
): Payload => ({
  action: "contact",
  club,
  stage: v.stage,
  note: v.note,
  due: v.due || null,
  ...(record
    ? { member: record.member ?? undefined, contact: record.id ?? undefined }
    : { name: v.name, phone: v.phone }),
});
