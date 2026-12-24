import KitSelect from "@/components/shared/KitSelect";
import {
  ListTools,
  useRouteValue,
  useOrder,
} from "@/features/portal/ListTools";
import { useState } from "react";
import DataTable, { type ColumnDef } from "@/components/shared/DataTable";
import Drawer from "@repo/ui/kit/Drawer";
import Card from "@repo/ui/kit/Card";
import { type Booking, fa, dateLabel, statuses } from "./sample";
const fields: ColumnDef<Booking>[] = [
  {
    header: "رزرو",
    accessorKey: "id",
    cell: ({ row }) => row.original.id.slice(0, 8),
  },
  {
    header: "وضعیت",
    accessorKey: "status",
    cell: ({ row }) => (
      <span
        className={
          [
            "text-emerald-600 dark:text-emerald-400",
            "text-amber-600",
            "text-red-500",
          ][row.original.status]
        }
      >
        ●　{statuses[row.original.status]}
      </span>
    ),
  },
  {
    header: "تاریخ",
    accessorKey: "day",
    cell: ({ row }) => dateLabel(row.original.day),
  },
  { header: "مشتری", accessorKey: "customer" },
  { header: "باشگاه", accessorKey: "club" },
  {
    header: "مبلغ (تومان)",
    accessorKey: "amount",
    cell: ({ row }) => <strong>{fa(row.original.amount)}</strong>,
  },
];

export default function Bookings({ rows }: { rows: Booking[] }) {
  const [status, setStatus] = useRouteValue<string>("bookingStatus", "-1");
  const [detail, open] = useState<string>();
  const booking = rows.find((row) => row.id === detail);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(7);
  const { order, onSort } = useOrder<Booking>(
    {
      id: (r) => r.id,
      status: (r) => r.status,
      day: (r) => r.day,
      customer: (r) => r.customer,
      club: (r) => r.club,
      amount: (r) => r.amount,
    },
    setPage,
  );
  const filtered = order(
    rows.filter((row) => +status < 0 || row.status === +status),
  );
  return (
    <Card>
      <div className="flex items-center justify-between mb-5">
        <h5>آخرین رزروها</h5>
        <ListTools>
          <KitSelect
            className="rounded-xl p-3 bg-gray-100 dark:bg-gray-800"
            aria-label="وضعیت رزرو"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value={-1}>همه وضعیت‌ها</option>
            {statuses.map((label, i) => (
              <option value={i} key={label}>
                {label}
              </option>
            ))}
          </KitSelect>
        </ListTools>
      </div>
      {filtered.length ? (
        <div className="overflow-x-auto whitespace-nowrap">
          <DataTable
            columns={[
              {
                header: "رزرو",
                accessorKey: "id",
                cell: ({ row }) => (
                  <button
                    className="text-primary font-bold cursor-pointer"
                    onClick={() => open(row.original.id)}
                  >
                    {row.original.id.slice(0, 8)}
                  </button>
                ),
              },
              ...fields.slice(1),
            ]}
            onSort={onSort}
            data={filtered.slice((page - 1) * size, page * size)}
            pageSizes={[7, 15, 30]}
            pagingData={{
              pageIndex: page,
              pageSize: size,
              total: filtered.length,
            }}
            onPaginationChange={setPage}
            onSelectChange={(n) => {
              setSize(n);
              setPage(1);
            }}
          />
        </div>
      ) : (
        <p>رزروی یافت نشد.</p>
      )}
      <Drawer
        title="جزئیات رزرو"
        isOpen={!!booking}
        onClose={() => open(undefined)}
        onRequestClose={() => open(undefined)}
      >
        {booking && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-primary/10 p-5">
              <h4>{booking.club}</h4>
              <p>{statuses[booking.status]}</p>
            </div>
            <bdi>{booking.id}</bdi>
            <p>مشتری · {booking.customer}</p>
            <p>{new Date(booking.date).toLocaleString("fa-IR")}</p>
            <h5 className="border-t pt-4">{fa(booking.amount)} تومان</h5>
          </div>
        )}
      </Drawer>
    </Card>
  );
}
