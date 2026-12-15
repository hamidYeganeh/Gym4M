import type { Values } from "./SettingsForm.types";
export function payload({ site_name, support_email }: Values) {
  return { site_name, support_email };
}
