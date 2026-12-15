export type Settings = { site_name: string; support_email: string };
export type Access = {
  id: string;
  body: { blocked: boolean } | { profile: string | null };
};
export type Panel = {
  settings: Settings;
  users: {
    id: string;
    firstname: string;
    lastname: string;
    phone_number: string;
    roles: string[];
    admin_profile: string;
    blocked: boolean;
  }[];
  profiles: { name: string; permissions: string[] }[];
  events: {
    created_at: string;
    actor: string;
    subject: string;
    action: string;
    details: Record<string, unknown>;
  }[];
};
