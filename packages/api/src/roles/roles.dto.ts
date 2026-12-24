export type RequestedRole = "business" | "coach";
export type Application = {
  role: RequestedRole;
  info: { name: string; phoneNumber: string; description: string };
};
export type RoleDecisionPayload =
  { status: "accepted" } | { status: "rejected"; reason: string };
export type RoleRequest = {
  id: string;
  name: string;
  role: RequestedRole;
  submittedAt: string;
  status: "pending" | RoleDecisionPayload["status"];
};
export type RoleDetails = RoleRequest & {
  applications?:
    | {
        businessName: string;
        city: string;
        ownerName: string;
        description: string;
        createdAt: string;
      }[]
    | null;
  phoneNumber: string;
  description: string;
  decidedAt: string | null;
  reviewer: string | null;
  reason: string | null;
};
export type RoleFilters = {
  sort?: string;
  page: number;
  role: RequestedRole | "";
  status: RoleRequest["status"];
};
