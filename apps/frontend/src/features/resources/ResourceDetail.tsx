"use client";
import Records from "@/components/shared/Records";
import { Icon, isIconName } from "@repo/icons";
import Geography from "@/modules/admin/overview/Geography";
import { useState } from "react";
import Link from "next/link";
import Card from "@repo/ui/kit/Card";
import Switcher from "@repo/ui/kit/Switcher";
import Input from "@repo/ui/kit/Input";
import DataTable from "@/components/shared/DataTable";
import { useSession } from "@repo/api/auth/auth.hooks";
import {
  useResourceDetails,
  useWrite,
  useHistory,
} from "@repo/api/resources/resources.hooks";
import {
  categories,
  type Related,
  type Portal,
} from "@repo/api/resources/resources.dto";
import { mediaUrl } from "@repo/api/media/media.endpoints";
import { useRouteValue } from "../portal/ListTools";
import { Metrics, Insights, localDay } from "../portal/Insights";
import { day } from "../engagement/labels";
import { actions } from "./actions";
function Toggle({
  portal,
  row,
}: {
  portal: Portal;
  row: Pick<Related, "kind" | "owner" | "name" | "id" | "isActive">;
}) {
  const write = useWrite(portal, row.kind);
  return (
    <>
      <Switcher
        checked={write.isPending ? !row.isActive : row.isActive}
        isLoading={write.isPending}
        aria-label={"وضعیت " + row.name}
        disabled={write.isPending || (portal === "business" && !row.owner)}
        onChange={() =>
          write.mutate({
            id: row.id,
            action: row.isActive ? "deactivate" : "activate",
          })
        }
      />
      {write.isError && <span role="alert">تغییر وضعیت انجام نشد</span>}
    </>
  );
}
export default function ResourceDetail({
  portal,
  kind,
  id,
}: {
  portal: Portal;
  kind: string;
  id: string;
}) {
  const user = useSession(portal).data?.user.id ?? "";
  const detail = useResourceDetails(portal, user, kind, id),
    history = useHistory(portal, user, kind, id);
  const [q, find] = useRouteValue<string>("child", "");
  const [page, set] = useState(1),
    [size, resize] = useState(10),
    [sort, order] = useState({ key: "name", order: "asc" });
  const r = detail.data,
    base = "/" + portal + "/resources/";
  if (detail.isError)
    return (
      <Card>
        دریافت اطلاعات منبع ممکن نیست.{" "}
        <Link href={base + kind}>بازگشت به فهرست</Link>
      </Card>
    );
  if (!r)
    return <div className="animate-pulse h-96 rounded-2xl bg-gray-400/10" />;
  const rows = r.children,
    active = rows.filter((c) => c.isActive).length,
    events = history.data ?? [];
  const filtered = rows
    .filter((c) => c.name.includes(q.trim()))
    .sort((a, b) => {
      const value = (x: Related) =>
        sort.key === "kind"
          ? categories[x.kind]
          : sort.key === "isActive"
            ? String(x.isActive)
            : x.name;
      return (
        value(a).localeCompare(value(b), "fa", { numeric: true }) *
        (sort.order === "desc" ? -1 : 1)
      );
    });
  const current = Math.min(page, Math.ceil(filtered.length / size) || 1);
  return (
    <main className="space-y-5 min-w-0">
      <header className="flex flex-wrap gap-4 items-center">
        {!r.imageId && isIconName(r.iconName) && (
          <Icon name={r.iconName} size={36} />
        )}
        {r.imageId && (
          <img
            className="size-16 rounded-xl object-cover"
            alt=""
            src={mediaUrl(portal, r.imageId, "preview")}
          />
        )}
        <div className="grow">
          <Link className="text-primary" href={base + kind}>
            {categories[kind]}
          </Link>
          {r.parent && (
            <>
              {" "}
              /{" "}
              <Link href={base + r.parent.kind + "/" + r.parent.id}>
                {r.parent.name}
              </Link>
            </>
          )}
          <h3>{r.name}</h3>
          {r.description}
          {kind.startsWith("locations/") && (
            <p className="text-sm mt-2">
              {r.latitude != null && r.longitude != null ? (
                <bdi dir="ltr">
                  {r.latitude}, {r.longitude}
                </bdi>
              ) : (
                "مختصات ثبت نشده"
              )}
            </p>
          )}
        </div>
        {!r.deletedAt && <Toggle portal={portal} row={{ ...r, kind }} />}
        <span>
          {r.deletedAt ? "زباله‌دان" : r.isActive ? "فعال" : "غیرفعال"}
        </span>
      </header>
      <Metrics
        items={[
          ["زیرمجموعه‌ها", rows.length],
          ["فعال", active],
          ["غیرفعال", rows.length - active],
          ["آخرین تغییر", day(r.updatedAt)],
        ]}
      />
      {portal === "admin" && kind === "locations/province" && (
        <Geography province={r.name} />
      )}
      {history.isError ? (
        <p role="alert">سوابق در دسترس نیست</p>
      ) : (
        history.isSuccess && (
          <Insights
            title="روند فعالیت"
            series={["تغییرات", "زیرمجموعه جدید"]}
            points={[
              ...rows.map((c) => ({ day: localDay(c.createdAt), a: 0, b: 1 })),
              ...events.map((e) => ({ day: localDay(e.created_at), a: 1 })),
            ]}
            groupTitle={rows.length ? "وضعیت زیرمجموعه‌ها" : "نوع فعالیت"}
            groups={
              rows.length
                ? [
                    ["فعال", active],
                    ["غیرفعال", rows.length - active],
                  ]
                : Array.from(new Set(events.map((e) => e.action))).map((a) => [
                    actions[a] ?? a,
                    events.filter((e) => e.action === a).length,
                  ])
            }
          />
        )
      )}
      {rows.length > 0 && (
        <Card>
          <div className="flex flex-wrap gap-3 items-center mb-4">
            <h5 className="grow">
              {kind === "locations/province" ? "شهرهای استان" : "زیرمجموعه‌ها"}
            </h5>
            <div>
              <Input
                placeholder="جست‌وجوی نام"
                value={q}
                onChange={(e) => {
                  find(e.target.value);
                  set(1);
                }}
              />
            </div>
          </div>
          <div dir="rtl" className="resources-table related-resources">
            <DataTable<Related>
              selectable
              canSelect={(r) => portal !== "business" || !!r.owner}
              data={filtered.slice((current - 1) * size, current * size)}
              noData={!filtered.length}
              pagingData={{
                pageIndex: current,
                pageSize: size,
                total: filtered.length,
              }}
              onSelectChange={(v) => {
                resize(v);
                set(1);
              }}
              onPaginationChange={set}
              onSort={(v) =>
                order({ key: String(v.key), order: v.order || "asc" })
              }
              columns={[
                {
                  id: "toggle",
                  header: "",
                  enableSorting: false,
                  cell: ({ row }) => (
                    <Toggle portal={portal} row={row.original} />
                  ),
                },
                {
                  header: "نام",
                  accessorKey: "name",
                  cell: ({ row: { original: c } }) => (
                    <Link
                      className="font-bold hover:text-primary"
                      href={base + c.kind + "/" + c.id}
                    >
                      {c.name}
                    </Link>
                  ),
                },
                {
                  header: "نوع",
                  accessorKey: "kind",
                  cell: ({ row }) =>
                    categories[row.original.kind]?.split("/").pop(),
                },
                {
                  header: "وضعیت",
                  accessorKey: "isActive",
                  cell: ({ row }) => (
                    <span
                      className={
                        row.original.isActive
                          ? "text-emerald-500"
                          : "opacity-70"
                      }
                    >
                      {row.original.isActive ? "فعال" : "غیرفعال"}
                    </span>
                  ),
                },
              ]}
            />
          </div>
        </Card>
      )}
      <Card>
        <h5>آخرین فعالیت‌ها</h5>
        <Records
          rows={events.slice(0, 8)}
          fields={[
            ["رویداد", (e) => actions[e.action] ?? e.action],
            ["زمان", (e) => new Date(e.created_at).toLocaleString("fa-IR")],
          ]}
        />
        <p className="mt-3">تاریخ ثبت · {day(r.createdAt)}</p>
      </Card>
    </main>
  );
}
