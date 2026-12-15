export type EntryInput = {
  kind: string;
  title: string;
  aliases: string[];
  icon: string;
  position: number;
  parents: string[];
  attributes: Record<string, string | number | boolean>;
  active: boolean;
  version?: number;
};
export type Entry = EntryInput & { id: string; version: number };
export type Revision = { actor: string; changed: string; snapshot: Entry };
