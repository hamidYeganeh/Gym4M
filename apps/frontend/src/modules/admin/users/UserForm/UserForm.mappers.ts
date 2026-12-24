import type { Fields } from "./UserForm.types";
import type { ProfileInput } from "@repo/api/users/users.dto";
import { digits } from "./UserForm.schema";
export function defaults(v?: ProfileInput): Fields {
  return {
    firstname: v?.firstname ?? "",
    lastname: v?.lastname ?? "",
    email: v?.email ?? "",
    phoneNumber: v?.phoneNumber.replace("+98", "0") ?? "",
    country: v?.country ?? "ایران",
    address: v?.address ?? "",
    latitude:v?.latitude??null,longitude:v?.longitude??null,
    cityId: v?.cityId ?? null,
    city: v?.city ?? "",
    postalCode: v?.postalCode ?? "",
    tags: v?.tags ?? [],
    avatarId: v?.avatarId ?? null,
  };
}
export function payload(v: Fields): ProfileInput {
  return {
    ...v,
    phoneNumber: "+98" + digits(v.phoneNumber).slice(-10),
    postalCode: digits(v.postalCode),
  };
}
