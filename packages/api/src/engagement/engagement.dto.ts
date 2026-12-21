export type Panel = "admin" | "business";
export type Stage = "lead" | "contacted" | "trial" | "member" | "lost";
export type State = "pending" | "approved" | "paused" | "rejected";
export type Contact = {
  id: string | null;
  member: string | null;
  name: string;
  phone: string | null;
  visits: number;
  last: string | null;
  stage: Stage;
  due: string | null;
  history: {
    note: string;
    stage: Stage;
    created: string;
    due: string | null;
  }[];
};
export type Ad = {
  daily: { day: string; views: number; clicks: number }[];
  club: string;
  id: string;
  title: string;
  copy: string;
  starts: string;
  ends: string;
  state: State;
  reason: string | null;
  views: number;
  clicks: number;
};
export type Items = { crm: Contact; ads: Ad };
export type Result<K extends keyof Items> = {
  clubs: { id: string; name: string; status: string; pending: number }[];
  items: Items[K][];
};
export type Featured =
  | ({ id: string; club: string; name: string } & Pick<
      Ad,
      "title" | "copy" | "ends"
    >)
  | { id: null };
export type Command = { club: string } & (
  | {
      action: "contact";
      member?: string;
      contact?: string;
      name?: string;
      phone?: string;
      stage: Stage;
      due: string | null;
      note: string;
    }
  | ({ action: "ad" } & Pick<Ad, "title" | "copy" | "starts" | "ends">)
  | { action: "status"; id: string; state: State; reason?: string }
);

export type LeadData = {
  name: string;
  phone: string;
  stage: string;
  next: string;
  due: string;
  contract: string;
  note: string;
};
export type Lead = {
  updated: string;
  id: string;
  version: number;
  details: LeadData;
  history: (LeadData & { at: string })[];
};
export type LeadCommand = { id?: string; version?: number; details?: LeadData };
