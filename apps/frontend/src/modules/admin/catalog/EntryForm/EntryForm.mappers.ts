import type { Entry, EntryInput } from "@repo/api/catalog/catalog.dto";
import type { Values } from "./EntryForm.types";
import { fields } from "../config";
export function initial(kind: string, row?: Entry): Values {
  return {
    kind,
    title: row?.title ?? "",
    aliases: row?.aliases.join("، ") ?? "",
    icon: row?.icon ?? "",
    position: row?.position ?? 0,
    active: row?.active ?? true,
    parents: row?.parents ?? [],
    attributes:
      row?.attributes ??
      Object.fromEntries(
        (fields[kind] ?? []).map(([key, , type]) => [
          key,
          typeof type === "object"
            ? Object.keys(type)[0]
            : type === "number"
              ? 0
              : type === "boolean"
                ? false
                : "",
        ]),
      ),
  };
}
export function payload(v: Values, version?: number): EntryInput {
  return {
    ...v,
    version,
    aliases: v.aliases
      .split(/[,،]/)
      .map((s) => s.trim())
      .filter(Boolean),
  };
}
