"use client";
import Link from "next/link";
import { useSession } from "@repo/api/auth/auth.hooks";
import { useResources } from "@repo/api/resources/resources.hooks";
import type { Portal } from "@repo/api/resources/resources.dto";
import AdaptiveCard from "@/components/shared/AdaptiveCard";
import Progress from "@repo/ui/kit/Progress";
import Avatar from "@repo/ui/kit/Avatar";
import {
  TbBallFootball,
  TbBarbell,
  TbBuilding,
  TbChevronLeft,
  TbMapPin,
} from "react-icons/tb";
const groups = [
  ["locations/city", "شهرها", TbMapPin, "bg-blue-100 text-blue-700"],
  [
    "sports/disciplines",
    "رشته‌های ورزشی",
    TbBallFootball,
    "bg-amber-100 text-amber-700",
  ],
  ["equipment/items", "تجهیزات", TbBarbell, "bg-violet-100 text-violet-700"],
  [
    "facilities/amenities",
    "امکانات رفاهی",
    TbBuilding,
    "bg-emerald-100 text-emerald-700",
  ],
] as const;
function Summary({
  portal,
  user,
  item,
}: {
  portal: Portal;
  user: string;
  item: (typeof groups)[number];
}) {
  const [kind, label, Icon, color] = item;
  const filters = { page: 1, pageSize: 1, search: "", trash: false };
  const total = useResources(portal, user, kind, filters);
  const active = useResources(portal, user, kind, {
    ...filters,
    isActive: true,
  });
  const count = total.data?.meta.total;
  const enabled = active.data?.meta.total;
  return (
    <Link
      href={"/" + portal + "/resources/" + kind}
      className="block rounded-xl p-3 hover:bg-gray-100 dark:hover:bg-gray-800"
    >
      <div className="flex items-center gap-3">
        <Avatar className={color} icon={<Icon />} size={38} shape="round" />
        <div className="grow">
          <h6>{label}</h6>
          <small>
            {total.isError || active.isError
              ? "دریافت ناموفق"
              : enabled === undefined || count === undefined
                ? "در حال دریافت…"
                : enabled.toLocaleString("fa-IR") +
                  " فعال از " +
                  count.toLocaleString("fa-IR")}
          </small>
        </div>
        <TbChevronLeft size={18} />
      </div>
      <div className="mt-3">
        <Progress
          percent={count && enabled ? Math.round((enabled / count) * 100) : 0}
          size="sm"
          showInfo={false}
        />
      </div>
    </Link>
  );
}
export default function ResourceOverview({ portal }: { portal: Portal }) {
  const user = useSession(portal).data?.user.id ?? "";
  return (
    <AdaptiveCard>
      <div className="flex flex-wrap gap-3 items-center justify-between mb-4">
        <h5>وضعیت اطلاعات پایه</h5>
        <Link
          className="text-primary font-semibold"
          href={"/" + portal + "/resources"}
        >
          همه دسته‌ها
        </Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {groups.map((item) => (
          <Summary key={item[0]} portal={portal} user={user} item={item} />
        ))}
      </div>
    </AdaptiveCard>
  );
}
