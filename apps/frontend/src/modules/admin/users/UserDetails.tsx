import { Link, useParams } from "react-router";
import Container from "@/ecme/components/shared/Container";
import AdaptiveCard from "@/ecme/components/shared/AdaptiveCard";
import { useUserDetails } from "@repo/api/users/users.hooks";
import { ApiError } from "@repo/api/http";
import { UserIdentity, UserRoles } from "./UserIdentity";
import type { UserDetails as Profile } from "@repo/api/users/users.dto";

function UserProfile({ user }: { user: Profile }) {
  const fields = [
    ["شماره موبایل", user.phoneNumber],
    ["نام کاربری", user.username || "—"],
    [
      "تاریخ تولد",
      new Date(user.birthdate).toLocaleDateString("fa-IR", { timeZone: "UTC" }),
    ],
    ["شناسه کاربر", user.id],
  ];
  return (
    <div className="space-y-6">
      <UserIdentity user={user} />
      <UserRoles roles={user.roles} />
      <dl className="grid gap-6 sm:grid-cols-2 border-t pt-6">
        {fields.map(([title, value]) => (
          <div key={title}>
            <dt className="mb-2">{title}</dt>
            <dd className="font-semibold break-all text-gray-900 dark:text-gray-100">
              <bdi dir="ltr">{value}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
export default function UserDetails() {
  const { userId } = useParams();
  const { data, error, isPending, refetch } = useUserDetails(userId ?? "");
  const missing =
    error instanceof ApiError && [400, 404].includes(error.status);
  return (
    <Container>
      <AdaptiveCard>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3>جزئیات کاربر</h3>
            <Link to="/users" className="text-primary font-semibold">
              بازگشت به کاربران
            </Link>
          </div>
          {isPending && <p role="status">در حال دریافت اطلاعات…</p>}
          {missing && <p role="alert">کاربر یافت نشد.</p>}
          {error && !missing && (
            <p role="alert">
              دریافت اطلاعات انجام نشد.{" "}
              <button className="text-primary" onClick={() => refetch()}>
                تلاش مجدد
              </button>
            </p>
          )}
          {data && <UserProfile user={data} />}
        </div>
      </AdaptiveCard>
    </Container>
  );
}
