"use client";
import ActionDialog from "./ActionDialog";
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import Card from "@repo/ui/kit/Card";
import Button from "@repo/ui/kit/Button";
import Input from "@repo/ui/kit/Input";
import DataTable, { type ColumnDef } from "@/components/shared/DataTable";
import { TbCalendarEvent, TbQrcode, TbUsers, TbDownload } from "react-icons/tb";
import type {
  Booking,
  Portal,
  Detail,
} from "@repo/api/businesses/businesses.dto";
import { useSession } from "@repo/api/auth/auth.hooks";
import { useClubs } from "@repo/api/businesses/businesses.hooks";
import { ReceptionForm } from "./ReceptionForm/ReceptionForm";
import { summary, status, exportBookings } from "./receptionReport";
import { date, filter } from "./labels";
const modes = [
  ["desk", "رزرو حضوری", TbCalendarEvent],
  ["admit", "اسکن بلیت", TbQrcode],
  ["staff", "کارکنان", TbUsers],
] as const;
export default function ReceptionPanel({
  portal,
  club,
  writable,
}: {
  portal: Portal;
  club: Detail;
  writable: boolean;
}) {
  const user = useSession(portal).data?.user.id;
  const { change } = useClubs(portal, club.id);
  const [mode, set] = useState<"desk" | "staff" | "admit">("desk");
  const [query, search] = useState(""),
    [state, choose] = useState(""),
    [page, go] = useState(1),
    [size, resize] = useState(10),
    [ticket, show] = useState("");
  const [cancel, ask] = useState<Booking | null>(null);
  const staff = writable && (portal === "admin" || club.owner === user);
  const rows = club.bookings.filter(
    (b) => b.name.includes(query.trim()) && (!state || status(b) === state),
  );
  const current = Math.min(page, Math.ceil(rows.length / size) || 1);
  const selected = club.bookings.find((b) => b.id === ticket);
  const columns: ColumnDef<Booking>[] = [
    { header: "ورزشکار", accessorKey: "name" },
    { header: "زمان سانس", cell: ({ row }) => date(row.original.starts) },
    {
      header: "مبلغ (تومان)",
      cell: ({ row }) => row.original.price.toLocaleString("fa-IR"),
    },
    {
      header: "وضعیت",
      cell: ({ row: { original: b } }) => (
        <span
          className={
            "rounded-lg px-3 py-1 " +
            (b.cancelled
              ? "bg-red-100 text-red-900"
              : b.payment === "pending"
                ? "bg-amber-100 text-amber-900"
                : "bg-emerald-100 text-emerald-900")
          }
        >
          {status(b)}
        </span>
      ),
    },
    {
      header: "ورود",
      cell: ({ row }) =>
        row.original.admitted ? date(row.original.admitted) : "—",
    },
    {
      id: "actions",
      cell: ({ row: { original: b } }) =>
        !b.cancelled &&
        !b.admitted && (
          <div className="flex gap-2">
            {b.ticket && (
              <Button size="sm" icon={<TbQrcode />} onClick={() => show(b.id)}>
                بلیت
              </Button>
            )}
            {writable && Date.parse(b.starts) > Date.parse(club.asOf) && (
              <Button
                size="sm"
                disabled={change.isPending}
                onClick={() => ask(b)}
              >
                لغو
              </Button>
            )}
          </div>
        ),
    },
  ];
  return (
    <div className="space-y-5 min-w-0">
      {cancel && (
        <ActionDialog
          title="لغو رزرو"
          close={() => ask(null)}
          busy={change.isPending}
          submit={() =>
            change.mutate(
              {
                kind: "reception",
                id: club.id,
                body: { action: "cancel", booking: cancel.id },
              },
              { onSettled: () => ask(null) },
            )
          }
        >
          <p>
            {cancel.name} • {date(cancel.starts)}
          </p>
          <p>
            {cancel.desk
              ? "بازپرداخت حضوری بر عهده باشگاه است."
              : "مبالغ آنلاین پرداخت‌شده به صف بازپرداخت می‌روند."}
          </p>
        </ActionDialog>
      )}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {summary(club).map(([title, value]) => (
          <Card key={title}>
            <span>{title}</span>
            <h3 className="mt-3">{value.toLocaleString("fa-IR")}</h3>
          </Card>
        ))}
      </div>
      {(portal === "business" || writable) && (
        <Card>
          <div className="flex flex-wrap gap-2 mb-5">
            {modes.map(([key, title, Icon]) =>
              key === "staff" && !staff ? null : (
                <Button
                  key={key}
                  variant={key === mode ? "solid" : "default"}
                  icon={<Icon />}
                  onClick={() => set(key)}
                >
                  {title}
                </Button>
              ),
            )}
          </div>
          <ReceptionForm
            key={mode}
            club={club}
            portal={portal}
            action={mode === "staff" && !staff ? "desk" : mode}
          />
        </Card>
      )}
      {selected?.ticket && !selected.admitted && (
        <Card>
          <div className="flex flex-wrap gap-5 items-center">
            <QRCodeSVG value={selected.ticket} marginSize={4} />
            <div>
              <h5>{selected.name}</h5>
              <p>{date(selected.starts)}</p>
              <code className="break-all">{selected.ticket}</code>
            </div>
            <Button onClick={() => show("")}>بستن بلیت</Button>
          </div>
        </Card>
      )}
      <Card>
        <div className="flex gap-3 flex-wrap items-center justify-between mb-4">
          <h4>فهرست رزروها</h4>
          <Button icon={<TbDownload />} onClick={() => exportBookings(rows)}>
            خروجی CSV
          </Button>
        </div>
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="grow">
            <Input
              placeholder="جستجوی ورزشکار"
              aria-label="جستجوی ورزشکار"
              value={query}
              onChange={(e) => {
                search(e.target.value);
                go(1);
              }}
            />
          </div>
          <select
            className={filter}
            aria-label="وضعیت رزرو"
            value={state}
            onChange={(e) => {
              choose(e.target.value);
              go(1);
            }}
          >
            <option value="">همه وضعیت‌ها</option>
            {Array.from(new Set(club.bookings.map(status))).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
        {change.isError && <p role="alert">لغو رزرو انجام نشد.</p>}
        <div className="overflow-auto whitespace-nowrap">
          <DataTable
            columns={columns.map((c) => ({ ...c, enableSorting: false }))}
            data={rows.slice((current - 1) * size, current * size)}
            noData={!rows.length}
            pagingData={{
              pageIndex: current,
              pageSize: size,
              total: rows.length,
            }}
            onPaginationChange={go}
            onSelectChange={(n) => {
              resize(n);
              go(1);
            }}
          />
        </div>
      </Card>
    </div>
  );
}
