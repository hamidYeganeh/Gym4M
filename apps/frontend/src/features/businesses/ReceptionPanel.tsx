"use client";
import KitSelect from "@/components/shared/KitSelect";
import {
  ListTools,
  useRouteValue,
  useOrder,
} from "@/features/portal/ListTools";
import { EngagementsWidget } from "./CapacityWidgets";
import ActionDialog from "./ActionDialog";
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import Card from "@repo/ui/kit/Card";
import Button from "@repo/ui/kit/Button";
import Input from "@repo/ui/kit/Input";
import DataTable, { type ColumnDef } from "@/components/shared/DataTable";
import {
  TbCalendarEvent,
  TbQrcode,
  TbUsers,
  TbWallet,
  TbDoorEnter,
  TbTicket,
} from "react-icons/tb";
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
  ["admit", "ثبت ورود", TbQrcode],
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
  const [query, search] = useRouteValue<string>("athlete", "");
  const [state, choose] = useRouteValue<string>("status", "");
  const [day, setDay] = useRouteValue<string>("day", "");
  const [amount, setAmount] = useRouteValue<string>("amount", "");
  const [entry, setEntry] = useRouteValue<string>("entry", "");
  const [page, go] = useRouteValue<number>("page", 1);
  const [size, resize] = useRouteValue<number>("pageSize", 10);
  const [admit, confirmEntry] = useState<Booking | null>(null);
  const { order, onSort } = useOrder<Booking>(
    {
      name: (b) => b.name,
      starts: (b) => b.starts,
      price: (b) => b.price,
      status,
      admitted: (b) => b.admitted,
    },
    go,
  );
  const [ticket, show] = useState("");
  const [cancel, ask] = useState<Booking | null>(null);
  const staff = writable && (portal === "admin" || club.owner === user);
  const rows = order(
    club.bookings.filter(
      (b) =>
        (b.name.includes(query.trim()) ||
          b.ticket?.toLowerCase().endsWith(query.trim().toLowerCase())) &&
        (!state || status(b) === state) &&
        (!day ||
          new Date(b.starts).toLocaleDateString("sv-SE", {
            timeZone: "Asia/Tehran",
          }) === day) &&
        (!amount || b.price === Number(amount)) &&
        (!entry || Boolean(b.admitted) === (entry === "yes")),
    ),
  );
  const current = Math.min(page, Math.ceil(rows.length / size) || 1);
  const selected = club.bookings.find((b) => b.id === ticket);
  const columns: ColumnDef<Booking>[] = [
    { header: "ورزشکار", accessorKey: "name" },
    {
      accessorKey: "starts",
      header: "زمان سانس",
      cell: ({ row }) => date(row.original.starts),
    },
    {
      accessorKey: "price",
      header: "مبلغ (تومان)",
      cell: ({ row }) => row.original.price.toLocaleString("fa-IR"),
    },
    {
      id: "status",
      accessorFn: status,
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
      accessorKey: "admitted",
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
            {b.ticket && (portal === "business" || writable) && (
              <Button size="sm" variant="solid" onClick={() => confirmEntry(b)}>
                ثبت ورود
              </Button>
            )}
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
      {admit?.ticket && (
        <ActionDialog
          title="تأیید ورود ورزشکار"
          busy={change.isPending}
          close={() => confirmEntry(null)}
          submit={() =>
            change.mutate(
              {
                kind: "reception",
                id: club.id,
                body: { action: "admit", ticket: admit.ticket! },
              },
              { onSuccess: () => confirmEntry(null) },
            )
          }
        >
          <p>
            {admit.name} • {date(admit.starts)}
          </p>
          <p>
            چهار نویسه آخر بلیت را با ورزشکار تطبیق دهید{" "}
            <b dir="ltr">{admit.ticket.slice(-4)}</b>
          </p>
          {change.isError && (
            <p role="alert">اعتبار بلیت و زمان ورود را بررسی کنید.</p>
          )}
        </ActionDialog>
      )}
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
        {summary(club).map(([title, value], i) => (
          <Card key={title} className="pulse-stat">
            <i>
              {
                [
                  <TbCalendarEvent key="c" />,
                  <TbTicket key="t" />,
                  <TbDoorEnter key="d" />,
                  <TbWallet key="w" />,
                ][i]
              }
            </i>
            <span>{title}</span>
            <h3 className="mt-3">{value.toLocaleString("fa-IR")}</h3>
          </Card>
        ))}
      </div>
      <EngagementsWidget club={club} />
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
          {mode === "admit" && (
            <p className="mb-4">
              برای پذیرش بدون دوربین، از فیلترهای فهرست پایین نام ورزشکار را
              پیدا کنید و «ثبت ورود» را بزنید.
            </p>
          )}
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
          <ListTools
            download={() => exportBookings(rows)}
            disabled={!rows.length}
          >
            {" "}
            <div className="grow">
              <Input
                placeholder="نام ورزشکار یا انتهای کد بلیت"
                aria-label="جستجوی ورزشکار"
                value={query}
                onChange={(e) => {
                  search(e.target.value);
                  go(1);
                }}
              />
            </div>
            <KitSelect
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
            </KitSelect>
            <label>
              روز سانس
              <Input
                type="date"
                value={day}
                onChange={(e) => {
                  setDay(e.target.value);
                  go(1);
                }}
              />
            </label>
            <Input
              type="number"
              placeholder="مبلغ به تومان"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                go(1);
              }}
            />
            <KitSelect
              className={filter}
              value={entry}
              onChange={(e) => {
                setEntry(e.target.value);
                go(1);
              }}
            >
              <option value="">همه ورودها</option>
              <option value="yes">وارد شده</option>
              <option value="no">وارد نشده</option>
            </KitSelect>
            <Button
              onClick={() => {
                search("");
                choose("");
                setEntry("");
                setDay("");
                setAmount("");
                go(1);
              }}
            >
              پاک کردن فیلترها
            </Button>
          </ListTools>
        </div>
        {change.isError && <p role="alert">عملیات پذیرش انجام نشد.</p>}
        <div className="overflow-auto whitespace-nowrap">
          <DataTable
            columns={columns}
            onSort={onSort}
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
