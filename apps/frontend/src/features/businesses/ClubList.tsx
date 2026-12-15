"use client";
import { useState } from "react";
import Link from "next/link";
import {
  TbBuilding,
  TbCircleCheck,
  TbClock,
  TbBan,
  TbPlus,
  TbCloudDownload,
  TbSearch,
  TbEye,
  TbPencil,
} from "react-icons/tb";
import Avatar from "@repo/ui/kit/Avatar";
import Button from "@repo/ui/kit/Button";
import Input from "@repo/ui/kit/Input";
import Card from "@repo/ui/kit/Card";
import DataTable, { type ColumnDef } from "@/components/shared/DataTable";
import { useClubs } from "@repo/api/businesses/businesses.hooks";
import { clubImage } from "@repo/api/businesses/businesses.endpoints";
import type { Club, Portal } from "@repo/api/businesses/businesses.dto";
import { base, button, filter, states } from "./labels";
import ClubMap from "./ClubMap";
import { download } from "./download";
export function Stats({ clubs }: { clubs: Club[] }) {
  const live = clubs.filter((c) => c.status !== "trash");
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      {(
        [
          ["همه باشگاه‌ها", live.length, TbBuilding, "bg-sky-200"],
          [
            "فعال",
            live.filter((c) => c.status === "active").length,
            TbCircleCheck,
            "bg-emerald-200",
          ],
          [
            "در انتظار بررسی",
            live.filter((c) => c.status === "pending").length,
            TbClock,
            "bg-orange-200",
          ],
          [
            "تعلیق",
            live.filter((c) => c.status === "suspended").length,
            TbBan,
            "bg-rose-200",
          ],
        ] as const
      ).map(([label, n, Icon, color]) => (
        <Card key={label}>
          <div className="flex items-center flex-wrap gap-3 justify-between">
            <div>
              {label}
              <h3 className="mt-2">{n.toLocaleString("fa-IR")}</h3>
            </div>
            <Icon
              size={48}
              className={color + " rounded-full text-gray-900 p-3"}
            />
          </div>
        </Card>
      ))}
    </div>
  );
}
export function StatusBadge({ status }: { status: Club["status"] }) {
  return (
    <span
      className={
        "inline-block text-xs font-bold px-3 py-1 rounded-lg " +
        (status === "active"
          ? "bg-emerald-100 text-emerald-900"
          : status === "pending"
            ? "bg-amber-100 text-amber-900"
            : status === "draft"
              ? "bg-sky-100 text-sky-900"
              : "bg-rose-100 text-rose-900")
      }
    >
      {states[status]}
    </span>
  );
}
export default function ClubList({
  portal,
  view,
}: {
  portal: Portal;
  view: string;
}) {
  const { list, writable } = useClubs(portal);
  const root = base(portal);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sort, setSort] = useState({ key: "", desc: false });
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [selected, select] = useState<string[]>([]);
  const all = list.data ?? [];
  const initial = all.filter((c) =>
    view === "trash"
      ? c.status === "trash"
      : view === "requests"
        ? c.status === "pending"
        : c.status !== "trash",
  );
  const fields: Record<string, (c: Club) => string> = {
    name: (c) => c.profile.name,
    province: (c) => c.profile.province,
    city: (c) => c.profile.city,
    type: (c) => c.profile.type,
    owner: (c) => c.ownerName,
    status: (c) => states[c.status],
  };
  const rows = initial.filter(
    (c) =>
      [c.profile.name, c.ownerName, c.profile.phone, c.profile.city]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase().trim()) &&
      Object.entries(filters).every(([k, v]) => !v || fields[k]!(c) === v),
  );
  const by = fields[sort.key];
  if (by)
    rows.sort(
      (a, b) => by(a).localeCompare(by(b), "fa") * (sort.desc ? -1 : 1),
    );
  const columns: ColumnDef<Club>[] = [
    {
      id: "name",
      header: "باشگاه",
      accessorFn: fields.name,
      cell: ({ row: { original: c } }) => (
        <Link
          href={root + "/" + c.id}
          className="flex items-center gap-3 font-bold heading-text"
        >
          <Avatar
            shape="round"
            size={42}
            className="bg-sky-100 text-sky-800"
            src={
              c.profile.logo
                ? clubImage(portal, c.id, c.profile.logo)
                : undefined
            }
          >
            {c.profile.name[0]}
          </Avatar>
          {c.profile.name}
        </Link>
      ),
    },
    { id: "owner", header: "مالک", accessorFn: fields.owner },
    { id: "province", header: "استان", accessorFn: fields.province },
    { id: "city", header: "شهر", accessorFn: fields.city },
    { id: "type", header: "نوع", accessorFn: fields.type },
    {
      id: "status",
      header: "وضعیت",
      accessorFn: fields.status,
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      id: "links",
      header: "",
      enableSorting: false,
      cell: ({ row: { original: c } }) => (
        <div className="flex gap-4 text-xl">
          <Link aria-label="جزئیات" href={root + "/" + c.id}>
            <TbEye />
          </Link>
          {writable && !["trash", "suspended"].includes(c.status) && (
            <Link aria-label="ویرایش" href={root + "/" + c.id + "/edit"}>
              <TbPencil />
            </Link>
          )}
        </div>
      ),
    },
  ];
  const current = Math.min(page, Math.ceil(rows.length / size) || 1);
  const chosen = rows.filter((c) => selected.includes(c.id));
  if (list.isError)
    return <p role="alert">دریافت باشگاه‌ها امکان‌پذیر نیست.</p>;
  return (
    <main className="space-y-5">
      <Stats clubs={all} />
      <Card>
        <div className="space-y-5">
          <div className="flex flex-wrap gap-3 items-center">
            <h3 className="me-auto">
              {view === "map"
                ? "نقشه باشگاه‌ها"
                : view === "requests"
                  ? "بررسی درخواست‌ها"
                  : view === "trash"
                    ? "زباله‌دان باشگاه‌ها"
                    : "باشگاه‌ها"}
            </h3>
            <Button
              disabled={!rows.length}
              icon={<TbCloudDownload />}
              onClick={() => download(chosen.length ? chosen : rows)}
            >
              دانلود{" "}
              {chosen.length ? chosen.length.toLocaleString("fa-IR") : "CSV"}
            </Button>
            {writable && (
              <Link href={root + "/create"} className={button}>
                <TbPlus size={20} />
                افزودن باشگاه
              </Link>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="grow">
              <Input
                prefix={<TbSearch />}
                aria-label="جستجو"
                placeholder="نام باشگاه، شهر، مالک یا تلفن…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                  select([]);
                }}
              />
            </div>
            {Object.entries({
              province: "استان",
              city: "شهر",
              type: "نوع",
              status: "وضعیت",
            }).map(([key, label]) => (
              <select
                className={filter}
                aria-label={label}
                key={key}
                value={filters[key] ?? ""}
                onChange={(e) => {
                  setFilters({ ...filters, [key]: e.target.value });
                  setPage(1);
                  select([]);
                }}
              >
                <option value="">{label}</option>
                {[...new Set(initial.map(fields[key]!).filter(Boolean))].map(
                  (s) => (
                    <option key={s}>{s}</option>
                  ),
                )}
              </select>
            ))}
          </div>
          {view === "map" ? (
            <ClubMap clubs={rows} base={root} />
          ) : (
            <div className="overflow-auto whitespace-nowrap">
              <DataTable
                selectable
                columns={columns}
                loading={list.isPending}
                noData={!list.isPending && !rows.length}
                data={rows.slice((current - 1) * size, current * size)}
                pagingData={{
                  pageIndex: current,
                  pageSize: size,
                  total: rows.length,
                }}
                onPaginationChange={setPage}
                onSelectChange={(n) => {
                  setSize(n);
                  setPage(1);
                }}
                onSort={({ key, order }) => {
                  setSort({ key: String(key), desc: order === "desc" });
                  setPage(1);
                }}
                checkboxChecked={(c) => selected.includes(c.id)}
                indeterminateCheckboxChecked={(rs) =>
                  rs.length > 0 &&
                  rs.every((r) => selected.includes(r.original.id))
                }
                onCheckBoxChange={(on, c) =>
                  select(
                    on
                      ? [...selected, c.id]
                      : selected.filter((id) => id !== c.id),
                  )
                }
                onIndeterminateCheckBoxChange={(on, rs) => {
                  const ids = rs.map((r) => r.original.id);
                  select(
                    on
                      ? [...new Set([...selected, ...ids])]
                      : selected.filter((id) => !ids.includes(id)),
                  );
                }}
              />
            </div>
          )}
        </div>
      </Card>
    </main>
  );
}
