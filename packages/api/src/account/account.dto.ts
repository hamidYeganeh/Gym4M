export type Profile = { firstname: string; lastname: string; city: string };
export type Ticket = { kind: "export" | "correct" | "delete"; details: string };
export type Decision = { status: "completed" | "rejected"; response: string };
export type Pending = Ticket & { id: string; user_id: string };
export type Summary = Profile & {
  sessions: {
    audience: string;
    device: string;
    expires_at: string;
    created_at: string;
  }[];
  requests: (Ticket & {
    id: string;
    status: "pending" | Decision["status"];
    response: string | null;
  })[];
};
export type Change = { id: string; oldCode: string; newCode: string };
