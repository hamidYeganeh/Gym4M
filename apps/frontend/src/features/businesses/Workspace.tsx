"use client";
import KitSelect from "@/components/shared/KitSelect";
import {
  ListTools,
  useRouteValue,
  useOrder,
} from "@/features/portal/ListTools";

import Card from "@repo/ui/kit/Card";
import Link from "next/link";
import { useClubs } from "@repo/api/businesses/businesses.hooks";
import type { Portal } from "@repo/api/businesses/businesses.dto";
import Calendar from "./Calendar";
import ReceptionPanel from "./ReceptionPanel";
import { base, filter } from "./labels";
export default function Workspace({
  portal,
  tab,
}: {
  portal: Portal;
  tab: string;
}) {
  const { list } = useClubs(portal);
  const [id, select] = useRouteValue<string>("club", "");
  const clubs = list.data?.filter((c) => c.status !== "trash") ?? [];
  const chosen = clubs.find((c) => c.id === id) ?? clubs[0];
  const { detail, writable } = useClubs(
    portal,
    tab === "bookings" ? chosen?.id : "",
  );
  return (
    <main className="space-y-5">
      <Card>
        <div className="flex flex-wrap justify-between items-center">
          <h3>{tab === "slots" ? "مدیریت سانس‌ها" : "رزروها"}</h3>
          {chosen ? (
            <KitSelect
              aria-label="باشگاه"
              className={filter}
              value={chosen.id}
              onChange={(e) => select(e.target.value)}
            >
              {clubs.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.profile.name}
                </option>
              ))}
            </KitSelect>
          ) : list.isPending ? (
            "در حال دریافت…"
          ) : (
            <Link href={base(portal) + "/create"}>ایجاد باشگاه</Link>
          )}
        </div>
      </Card>
      {chosen && tab === "slots" ? (
        portal === "admin" ? (
          <Card>
            <Link
              className="font-bold"
              href={
                base(portal) +
                "/" +
                chosen.owner +
                "/clubs/" +
                chosen.id +
                "/slots"
              }
            >
              تقویم سانس‌های {chosen.profile.name} ←
            </Link>
          </Card>
        ) : (
          <Card className="min-w-0">
            <Calendar key={chosen.id} portal={portal} id={chosen.id} />
          </Card>
        )
      ) : (
        chosen &&
        (detail.data ? (
          <ReceptionPanel
            key={chosen.id}
            portal={portal}
            club={detail.data}
            writable={writable}
          />
        ) : detail.isError ? (
          "خطا در دریافت رزروها"
        ) : (
          "در حال دریافت…"
        ))
      )}
    </main>
  );
}
