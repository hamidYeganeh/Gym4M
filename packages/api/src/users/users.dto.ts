export type UserRole = "user" | "business" | "admin" | "coach";
export type UserSummary = {
  id: string;
  firstname: string;
  lastname: string;
  username: string | null;
  phoneNumber: string;
  city: string;
  email: string;
  blocked: boolean;
  deleted: string | null;
  avatarId: string | null;
  roles: UserRole[];
};
export type ProfileInput = Pick<
  UserSummary,
  "firstname" | "lastname" | "phoneNumber" | "email" | "city" | "avatarId"
> & {
  cityId?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  country: string;
  address: string;
  postalCode: string;
  tags: string[];
};
export type UserDetails = UserSummary &
  ProfileInput & {
    clubs: { id: string; name: string }[];
    sessions: { device: string; date: string; portal: string }[];
    bookings: {
      payment: string;
      name: string;
      date: string;
      cancelled: boolean;
      price: number;
    }[];
    lastLogin: string | null;
    events: { date: string; action: string }[];
    birthdate: string | null;
  };
export type UsersPage = { items: UserSummary[]; total: number };
export type UsersFilters = {
  status?: "active" | "blocked" | "trash" | "";
  sort?: string;
  order?: "asc" | "desc" | "";
  page: number;
  pageSize: number;
  search: string;
  role: UserRole | "";
};

export type UserAction = "delete" | "block" | "unblock" | "restore" | "revoke";
