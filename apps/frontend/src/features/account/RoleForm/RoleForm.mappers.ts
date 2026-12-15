import type { Values } from "./RoleForm.types";
export const payload = (v: Values, phoneNumber: string) => ({
  role: v.role,
  info: { phoneNumber, name: v.name, description: v.description },
});
