"use client";
import KitSelect from "@/components/shared/KitSelect";
import { useUserAction, usePermissions } from "@repo/api/users/users.hooks";
import Link from "next/link";
import { useState } from "react";
import { TbEye, TbPencil, TbSearch, TbUserPlus } from "@repo/icons";
import Input from "@repo/ui/kit/Input";
import Button from "@repo/ui/kit/Button";
import Card from "@repo/ui/kit/Card";
import DataTable, { type ColumnDef } from "@/components/shared/DataTable";
import type { UserSummary, UsersFilters } from "@repo/api/users/users.dto";
import { UserIdentity, roleNames } from "./UserIdentity";
import { useUsersList } from "./useUsersList";
import { ListTools } from "@/features/portal/ListTools";
import { usersClient } from "@repo/api/users/users.client";
import { downloadUsers } from "./downloadUsers";
const userColumns = (edit: boolean): ColumnDef<UserSummary>[] => [
  {
    id: "name",
    accessorKey: "lastname",
    header: "نام و نام خانوادگی",
    cell: ({ row }) => (
      <Link href={"/admin/users/" + row.original.id}>
        <UserIdentity user={row.original} />
      </Link>
    ),
  },
  {
    accessorKey: "email",
    header: "ایمیل",
    cell: ({ row }) => <bdi>{row.original.email || "—"}</bdi>,
  },
  {
    accessorKey: "phoneNumber",
    header: "شماره موبایل",
    cell: ({ row }) => <bdi dir="ltr">{row.original.phoneNumber}</bdi>,
  },
  {
    accessorKey: "city",
    header: "شهر",
    cell: ({ row }) => row.original.city || "—",
  },
  {
    accessorKey: "blocked",
    header: "وضعیت",
    cell: ({ row }) =>
      row.original.blocked ? (
        <span className="rounded-md px-3 py-1 bg-rose-200 text-rose-950">
          مسدود
        </span>
      ) : (
        <span className="rounded-md px-3 py-1 bg-emerald-200 text-emerald-950">
          فعال
        </span>
      ),
  },
  {
    id: "actions",
    enableSorting: false,
    header: "",
    cell: ({ row }) => (
      <div className="flex gap-4 text-xl">
        <Link
          className="hover:text-primary"
          hidden={!edit || !!row.original.deleted}
          aria-label="ویرایش"
          href={"/admin/users/" + row.original.id + "/edit"}
        >
          <TbPencil />
        </Link>
        <Link
          className="hover:text-primary"
          aria-label="مشاهده جزئیات"
          href={"/admin/users/" + row.original.id}
        >
          <TbEye />
        </Link>
      </div>
    ),
  },
];
export default function UsersList({ trash = false }: { trash?: boolean }) {
  const can = usePermissions();
  const { query, filters, changeFilters, search, setSearch } =
    useUsersList(trash);

  const [selected, setSelected] = useState<string[]>([]);
  const rows = query.data?.items ?? [];
  const chosen = rows.filter((row) => selected.includes(row.id));

  const mutation = useUserAction();
  const [busy, setBusy] = useState(false);
  const [message, report] = useState("");
  async function apply(action: "block" | "unblock" | "restore") {
    const targets = chosen.filter(
      (x) =>
        !x.roles.includes("admin") &&
        (trash || x.blocked === (action === "unblock")),
    );
    if (!targets.length || !confirm("تغییر وضعیت " + targets.length + " حساب؟"))
      return;
    setBusy(true);
    const failed: string[] = [];
    for (const row of targets) {
      try {
        await mutation.mutateAsync({ id: row.id, action });
      } catch {
        failed.push(row.id);
      }
    }
    setSelected(failed);
    setBusy(false);
    report(
      "موفق " + (targets.length - failed.length) + " • ناموفق " + failed.length,
    );
  }
  function update(v: Partial<UsersFilters>) {
    setSelected([]);
    changeFilters(trash ? { ...v, status: "trash" } : v);
  }
  return (
    <Card>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="me-auto">
            {trash ? "زباله‌دان کاربران" : "کاربران"}
            <small className="text-sm text-gray-500">
              {query.data?.total.toLocaleString("fa-IR")}
            </small>
          </h3>
          <Link className="mx-2" href="/admin/users/roles">
            درخواست‌های نقش
          </Link>
          {can("users.create") && !trash && (
            <Link
              href="/admin/users/create"
              className="inline-flex gap-2 items-center rounded-xl bg-primary text-gray-950 font-bold px-5 h-12"
            >
              <TbUserPlus size={20} />
              افزودن کاربر
            </Link>
          )}
        </div>
        <ListTools
          disabled={query.isFetching || !rows.length}
          download={async () => {
            if (chosen.length) return downloadUsers(chosen);
            const result: UserSummary[] = [];
            for (let page = 1; ; page++) {
              const batch = await usersClient.list({
                ...filters,
                page,
                pageSize: 100,
              });
              result.push(...batch.items);
              if (!batch.items.length || result.length >= batch.total) break;
            }
            return downloadUsers(result);
          }}
        >
          <div className="grow min-w-0">
            <Input
              prefix={<TbSearch />}
              type="search"
              aria-label="جستجوی کاربران"
              placeholder="جستجوی سریع نام، ایمیل، شهر یا موبایل…"
              value={search}
              maxLength={120}
              onChange={(e) => {
                setSelected([]);
                setSearch(e.target.value);
              }}
            />
          </div>
          <KitSelect
            className="rounded-xl p-3 bg-gray-100 dark:bg-gray-800"
            aria-label="نقش"
            value={filters.role}
            onChange={(e) =>
              update({ role: e.target.value as UsersFilters["role"] })
            }
          >
            <option value="">همه نقش‌ها</option>
            {Object.entries(roleNames).map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </KitSelect>
          {!trash && (
            <KitSelect
              className="rounded-xl p-3 bg-gray-100 dark:bg-gray-800"
              aria-label="وضعیت"
              value={filters.status ?? ""}
              onChange={(e) =>
                update({ status: e.target.value as UsersFilters["status"] })
              }
            >
              <option value="">همه وضعیت‌ها</option>
              <option value="active">فعال</option>
              <option value="blocked">مسدود</option>
            </KitSelect>
          )}
          <Button onClick={() => update({ status: "", role: "" })}>
            پاک کردن فیلترها
          </Button>
        </ListTools>
        {query.isError ? (
          <p role="alert">
            دریافت کاربران انجام نشد.{" "}
            <button onClick={() => query.refetch()}>تلاش مجدد</button>
          </p>
        ) : (
          <div className="overflow-auto whitespace-nowrap">
            {message && <p role="status">{message}</p>}
            {chosen.length > 0 &&
              can(trash ? "users.restore" : "users.block") && (
                <div className="flex gap-2 items-center mb-4">
                  {chosen.length} انتخاب شده{" "}
                  {trash ? (
                    <Button loading={busy} onClick={() => apply("restore")}>
                      بازیابی
                    </Button>
                  ) : (
                    <>
                      <Button disabled={busy} onClick={() => apply("block")}>
                        مسدودسازی
                      </Button>
                      <Button disabled={busy} onClick={() => apply("unblock")}>
                        رفع مسدودی
                      </Button>
                    </>
                  )}
                  {busy && "در حال ثبت…"}
                </div>
              )}
            <DataTable
              key={JSON.stringify(filters)}
              canSelect={(row) => !busy && !row.roles.includes("admin")}
              columns={userColumns(can("users.edit"))}
              data={rows}
              selectable
              checkboxChecked={(row) => selected.includes(row.id)}
              indeterminateCheckboxChecked={() =>
                !!chosen.length &&
                rows.every(
                  (r) => r.roles.includes("admin") || selected.includes(r.id),
                )
              }
              onCheckBoxChange={(on, row) =>
                setSelected((ids) =>
                  on ? [...ids, row.id] : ids.filter((id) => id !== row.id),
                )
              }
              onIndeterminateCheckBoxChange={(on) =>
                setSelected(
                  on
                    ? rows
                        .filter((r) => !r.roles.includes("admin"))
                        .map((r) => r.id)
                    : [],
                )
              }
              loading={query.isPending}
              noData={query.data?.total === 0}
              pagingData={{
                pageIndex: filters.page,
                pageSize: filters.pageSize,
                total: query.data?.total ?? 0,
              }}
              onPaginationChange={(page) => update({ page })}
              onSelectChange={(pageSize) => update({ pageSize })}
              onSort={({ key, order }) => update({ sort: String(key), order })}
            />
          </div>
        )}
      </div>
    </Card>
  );
}
