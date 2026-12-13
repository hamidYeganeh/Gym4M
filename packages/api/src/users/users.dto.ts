export type UserRole = "user" | "business" | "admin" | "coach";
export type UserSummary = {
  id: string;
  firstname: string;
  lastname: string;
  username: string | null;
  phoneNumber: string;
  roles: UserRole[];
};
export type UserDetails = UserSummary & { birthdate: string };
export type UsersPage = { items: UserSummary[]; total: number };
export type UsersFilters = {
  page: number;
  pageSize: number;
  search: string;
  role: UserRole | "";
};
