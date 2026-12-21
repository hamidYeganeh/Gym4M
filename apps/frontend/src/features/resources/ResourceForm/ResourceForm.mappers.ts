import type { Values } from "./ResourceForm.types";
export function payload(v: Values, version?: number) {
  return {
    ...v,
    latitude:
      v.latitude === undefined
        ? undefined
        : v.latitude
          ? Number(v.latitude)
          : null,
    longitude:
      v.longitude === undefined
        ? undefined
        : v.longitude
          ? Number(v.longitude)
          : null,
    version,
    parentId: v.parentId || null,
    imageId: v.imageId || null,
    icon: v.icon || null,
  };
}
