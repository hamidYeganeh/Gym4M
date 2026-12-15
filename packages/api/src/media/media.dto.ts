export type Media = {
  id: string;
  name: string;
  owner: string | null;
  size: number;
  mime: string;
  description: string | null;
  deletedAt: string | null;
};
export type MediaAction = {
  id: string;
  action: "delete" | "restore" | "hard-delete" | "edit";
  description?: string;
};
