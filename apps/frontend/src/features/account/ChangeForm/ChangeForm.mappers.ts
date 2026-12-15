import type { Values } from "./ChangeForm.types";
export const payload = (v: Values, id: string) => ({ ...v, id });
