import { mediaUrl } from "@repo/api/media/media.endpoints";
import type { UserSummary, UserRole } from "@repo/api/users/users.dto";
import Avatar from "@repo/ui/kit/Avatar";
export const roleNames: Record<UserRole, string> = {
  admin: "مدیر",
  business: "کسب‌وکار",
  user: "کاربر",
  coach: "مربی",
};
export function UserIdentity({ user }: { user: UserSummary }) {
  const name = [user.firstname, user.lastname].join(" ").trim();
  return (
    <div className="flex items-center gap-3">
      <Avatar
        src={
          user.avatarId
            ? mediaUrl("admin", user.avatarId, "preview")
            : undefined
        }
        shape="circle"
        className="bg-primary-subtle text-primary"
      >
        {name.charAt(0)}
      </Avatar>
      <div className="text-start">
        <strong className="text-gray-900 dark:text-gray-100">
          {name || user.phoneNumber}
        </strong>
        {user.username && (
          <div dir="ltr" className="text-xs text-gray-500">
            @{user.username}
          </div>
        )}
      </div>
    </div>
  );
}
export function UserRoles({ roles }: { roles: UserRole[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {roles.map((role) => (
        <span
          key={role}
          className="rounded-full bg-primary-subtle text-primary px-3 py-1 text-xs font-semibold"
        >
          {roleNames[role]}
        </span>
      ))}
    </div>
  );
}
