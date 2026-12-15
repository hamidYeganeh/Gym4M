"use client";
import { StatementCheck } from "./StatementCheck";
import Dialog from "@repo/ui/kit/Dialog";
import { net, fee, earned, exportLedger } from "./financialReport";
import ReceiptForm from "./ReceiptForm/ReceiptForm";
import Input from "@repo/ui/kit/Input";
import { TbDownload } from "react-icons/tb";
import { useState } from "react";
import Card from "@repo/ui/kit/Card";
import Button from "@repo/ui/kit/Button";
import DataTable, { type ColumnDef } from "@/components/shared/DataTable";
import { usePermissions } from "@repo/api/users/users.hooks";
import { useLedger } from "@repo/api/payments/payments.hooks";
import type { Portal, Entry } from "@repo/api/payments/payments.dto";
import { filter, date } from "./labels";
import { paymentLabels } from "./paymentLabels";
export default function Ledger({ portal }: { portal: Portal }) {
  const can = usePermissions(portal);
  const [entry, edit] = useState<Entry | null>(null);
  const [q, search] = useState("");
  const { list, reconcile, payout, refund } = useLedger(portal);
  const [status, set] = useState("");
  const [page, go] = useState(1);
  const [size, resize] = useState(10);
  const all = list.data ?? [];
  const [club, selectClub] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [exportState, setExport] = useState("idle");
  const clubs = new Map(all.map((r) => [r.clubId, r.club]));
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tehran" });
  const rows = all.filter(
    (r) =>
      (!club || r.clubId === club) &&
      (!from || day.format(new Date(r.date)) >= from) &&
      (!to || day.format(new Date(r.date)) <= to) &&
      (!status || r.status === status) &&
      [r.club, r.id, r.reference].join(" ").includes(q.trim()),
  );
  const columns: ColumnDef<Entry>[] = [
    { header: "سفارش", accessorKey: "id" },
    {
      header: "روش",
      cell: ({ row }) =>
        ({
          bank: "سامان آزمایشی",
          wallet: "کیف پول",
          zarinpal: "زرین‌پال",
          "zarinpal-test": "زرین‌پال آزمایشی",
        })[row.original.channel] ?? "—",
    },
    { header: "باشگاه", accessorKey: "club" },
    {
      header: "مبلغ (تومان)",
      accessorKey: "rial",
      cell: ({ row }) =>
        (Number(row.original.rial) / 10).toLocaleString("fa-IR"),
    },
    {
      header: "کمیسیون",
      cell: ({ row }) => fee(row.original).toLocaleString("fa-IR"),
    },
    {
      header: "خالص",
      cell: ({ row }) => net(row.original).toLocaleString("fa-IR"),
    },
    {
      header: "درخواست تسویه",
      cell: ({ row }) =>
        row.original.requested ? date(row.original.requested) : "—",
    },
    {
      header: "وضعیت",
      accessorKey: "status",
      cell: ({ row }) => (
        <span className="bg-sky-100 text-sky-900 px-2 py-1 rounded-lg">
          {paymentLabels[row.original.status]}
        </span>
      ),
    },
    {
      header: "آخرین تغییر",
      accessorKey: "date",
      cell: ({ row }) => date(row.original.date),
    },
    { header: "مرجع بانک", accessorKey: "reference" },
    { header: "رسید", accessorKey: "receipt" },
    {
      id: "action",
      header: "",
      cell: ({ row: { original: r } }) =>
        portal === "admin" &&
        can("payments") &&
        ["payable", "refund_due"].includes(r.status) ? (
          <>
            {r.status === "refund_due" &&
              r.canRefund &&
              (r.refundClaimed ? (
                <p>درخواست زرین‌پال • {r.refundCode ?? "تطبیق لازم است"}</p>
              ) : (
                <Button
                  disabled={refund.isPending}
                  onClick={() => {
                    if (
                      confirm(
                        "درخواست واقعی بازپرداخت سفارش " +
                          r.id +
                          " به مبلغ " +
                          Number(r.rial).toLocaleString("fa-IR") +
                          " ریال برای زرین‌پال ارسال شود؟",
                      )
                    )
                      refund.mutate(r.id);
                  }}
                >
                  درخواست استرداد بانکی
                </Button>
              ))}
            <Button
              size="sm"
              disabled={reconcile.isPending || refund.isPending}
              onClick={() => edit(r)}
            >
              {r.status === "payable" ? "ثبت تسویه" : "ثبت رسید بازپرداخت"}
            </Button>
          </>
        ) : portal === "business" &&
          r.owner &&
          r.status === "payable" &&
          !r.requested ? (
          <Button
            size="sm"
            disabled={payout.isPending}
            onClick={() => payout.mutate(r.id)}
          >
            درخواست تسویه
          </Button>
        ) : null,
    },
  ];
  return (
    <main className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3>کیف پول و تسویه</h3>
        <Button
          disabled={!rows.length || exportState === "busy"}
          icon={<TbDownload />}
          onClick={async () => {
            setExport("busy");
            try {
              await exportLedger(rows);
              setExport("idle");
            } catch {
              setExport("failed");
            }
          }}
        >
          خروجی اکسل
        </Button>
      </div>
      <p>
        دفتر تراکنش‌ها • مبالغ به تومان • تسویه و بازپرداخت با ثبت رسید توسط
        مسئول مالی
      </p>
      {exportState === "failed" && (
        <p role="alert">ساخت فایل اکسل انجام نشد. دوباره تلاش کنید.</p>
      )}
      <Card>
        <div className="flex flex-wrap gap-4 items-end">
          <label>
            باشگاه
            <select
              className={filter + " block max-w-full"}
              value={club}
              onChange={(e) => {
                selectClub(e.target.value);
                go(1);
              }}
            >
              <option value="">همه باشگاه‌ها</option>
              {Array.from(clubs, ([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            آخرین تغییر از
            <Input
              type="date"
              value={from}
              max={to}
              onChange={(e) => {
                setFrom(e.target.value);
                go(1);
              }}
            />
          </label>
          <label>
            تا پایان روز
            <Input
              type="date"
              value={to}
              min={from}
              onChange={(e) => {
                setTo(e.target.value);
                go(1);
              }}
            />
          </label>
          <Button
            onClick={() => {
              selectClub("");
              setFrom("");
              setTo("");
              search("");
              set("");
              go(1);
            }}
          >
            حذف فیلترها
          </Button>
        </div>
        {to && from > to && (
          <p role="alert">
            تاریخ پایان باید پس از تاریخ شروع یا برابر با آن باشد.
          </p>
        )}
        <p className="mt-4">
          فروش موفق آنلاین در نتایج فعلی •{" "}
          {rows.filter(earned).length.toLocaleString("fa-IR")} پرداخت
        </p>
        <h4>
          {list.data
            ? (
                rows
                  .filter(earned)
                  .reduce((sum, r) => sum + Number(r.rial), 0) / 10
              ).toLocaleString("fa-IR") + " تومان"
            : "—"}
        </h4>
      </Card>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <span>کمیسیون پرداخت‌های موفق</span>
          <h4 className="mt-4">
            {list.data
              ? (
                  rows.reduce(
                    (n, e) => n + (earned(e) ? Number(e.fee) : 0),
                    0,
                  ) / 10
                ).toLocaleString("fa-IR")
              : "—"}
          </h4>
        </Card>
        {["payable", "settled", "refund_due"].map((k) => (
          <Card key={k}>
            {paymentLabels[k]}
            <h4 className="mt-4">
              {list.data
                ? rows
                    .filter((r) => r.status === k)
                    .reduce(
                      (n, r) =>
                        n + (k === "refund_due" ? Number(r.rial) / 10 : net(r)),
                      0,
                    )
                    .toLocaleString("fa-IR")
                : "—"}
            </h4>
          </Card>
        ))}
      </div>
      {portal === "admin" && list.data && <StatementCheck rows={rows} />}
      {entry && (
        <Dialog
          isOpen
          onRequestClose={() => edit(null)}
          onClose={() => edit(null)}
        >
          <ReceiptForm
            key={entry.id}
            entry={entry}
            close={() => edit(null)}
            busy={reconcile.isPending}
            save={(v) => reconcile.mutate(v, { onSuccess: () => edit(null) })}
          />
        </Dialog>
      )}
      {refund.isError && (
        <p role="alert">
          نتیجه درخواست قطعی نیست. پیش از هر پرداخت، وضعیت را در زرین‌پال بررسی
          کنید.
        </p>
      )}
      {refund.isSuccess && (
        <p role="status">
          درخواست ثبت شد. پس از تأیید واریز، رسید را ثبت کنید.
        </p>
      )}
      {payout.isError && <p role="alert">ثبت درخواست تسویه ممکن نشد.</p>}
      {payout.isSuccess && <p role="status">درخواست تسویه ثبت شد.</p>}
      <Card>
        <div className="flex flex-wrap gap-3">
          <div className="grow">
            <Input
              placeholder="جستجوی باشگاه، سفارش یا مرجع"
              aria-label="جستجوی پرداخت"
              value={q}
              onChange={(e) => {
                search(e.target.value);
                go(1);
              }}
            />
          </div>
          <select
            className={filter + " mb-4"}
            value={status}
            aria-label="وضعیت پرداخت"
            onChange={(e) => {
              set(e.target.value);
              go(1);
            }}
          >
            <option value="">همه وضعیت‌ها</option>
            {Object.entries(paymentLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        {reconcile.isError && (
          <p role="alert">
            ثبت سند انجام نشد. دسترسی مالی و شماره رسید را بررسی کنید.
          </p>
        )}
        {list.isError ? (
          <p role="alert">گزارش مالی در دسترس نیست.</p>
        ) : (
          <div className="overflow-auto whitespace-nowrap">
            <DataTable
              columns={columns.map((c) => ({ ...c, enableSorting: false }))}
              data={rows.slice((page - 1) * size, page * size)}
              loading={list.isPending}
              noData={!list.isPending && !rows.length}
              pagingData={{
                pageIndex: page,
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
        )}
      </Card>
    </main>
  );
}
