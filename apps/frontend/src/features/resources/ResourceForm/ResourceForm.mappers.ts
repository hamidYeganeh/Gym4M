import type { Values } from "./ResourceForm.types";
export function payload(v: Values, version?: number) {
  return {
    ...v,
    version,
    parentId: v.parentId || null,
    imageId: v.imageId || null,
    icon: v.icon || null,
  };
}
