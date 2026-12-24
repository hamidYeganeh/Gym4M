export type Article = {
  id: string;
  title: string;
  body: string;
  created_at: string;
};
export type Portal = "admin" | "business" | "account" | "coach" | "discovery";
type Promotion = { code: string; percent: number; days: number };
export type Action =
  | {
      action: "editOffer";
      id: string;
      code: string;
      percent: number;
      expires: string;
      active: boolean;
    }
  | { action: "deleteOffer"; id: string }
  | {
      action: "reviewStatus";
      id: string;
      status: "approved" | "pending" | "rejected";
    }
  | { action: "plan"; club: string; member: string; body: string }
  | { action: "review"; club: string; stars: number; body: string }
  | { action: "wallet" | "archive"; id: string }
  | { action: "ticket"; kind: string; body: string }
  | { action: "coach"; club: string; phone: string }
  | { action: "assign"; club: string; id: string; coach: string }
  | { action: "remove"; club: string; id: string }
  | {
      action: "pass";
      club: string;
      phone: string;
      label: string;
      days: number;
      count: number;
    }
  | ({ action: "offer"; club: string } & Promotion)
  | ({ action: "campaign";club?:string } & Promotion)
  | { action: "disable"; id: string; club?: string }
  | { action: "reply"; club: string; id: string; body: string }
  | { action: "close" | "open"; club: string; day: string }
  | { action: "price"; club: string; start: number; end: number; price: number }
  | { action: "grant"; id: string; scopes: string[] }
  | {
      action: "terms";
      club: string;
      commission: number;
      cutoff: number;
      body: string;
    }
  | { action: "answer"; id: string; body: string }
  | { action: "moderate"; id: string; hidden: boolean }
  | { action: "publish"; title: string; body: string; id?: string }
  | { action: "credit"; phone: string; amount: number; receipt: string };
export type Named = { id: string; name: string };
export type Review = {
  club?: string;
  status?: "pending" | "approved" | "rejected";
  author_name?: string;
  reviewer?: string;
  reviewed_at?: string;
  created_at?: string;
  id: string;
  stars: number;
  body: string;
  reply?: string;
  hidden: boolean;
  name?: string;
};
export type Dashboard = {
  credits?: {
    id: string;
    amount: number;
    receipt: string;
    created_at: string;
    name: string;
  }[];
  allowed?: string[];
  staff?: (Named & { profile: string; scopes: string[] | null })[];
  clubs?: Named[];
  coaches?: Named[];
  members?: (Named & { club: string; visits: number; last: string | null })[];
  passes?: (Named & {
    club: string;
    label: string;
    expires: string;
    remaining: number | null;
  })[];
  plans?: (Named & { body: string; created_at: string })[];
  slots?: (Named & {
    club: string;
    coach: string | null;
    starts: string;
    ends: string;
    price: number;
    capacity: number;
    booked: number;
  })[];
  closures?: { day: string }[];
  cutoff?: number;
  terms?: {
    club: string;
    name?: string;
    contract: string;
    commission: number;
    cutoff: number;
  }[];
  cases?: {
    answered?: string;
    responder?: string;
    created_at?: string;
    id: string;
    name?: string;
    body: string;
    kind: string;
    reply: string | null;
    closed: boolean;
  }[];
  reviews?: Review[];
  banners?: { id: string; title: string; body: string }[];
  offers?: {
    uses?: number;
    total?: number;
    active?: boolean;
    club_name?: string;
    id: string;
    code: string;
    percent: number;
    expires: string;
    club: string | null;
  }[];
  wallet?: { id: string; amount: number; created_at: string }[];
  orders?: (Named & {
    amount: string;
    state: string;
    reference: string | null;
    channel: string;
    updated_at: string;
    starts: string;
  })[];
  metrics?: {
    total: number;
    visits: number;
    cancelled: number;
    customers: number;
  }[];
};
