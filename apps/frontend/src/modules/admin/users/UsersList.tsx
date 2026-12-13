"use client";

import Link from 'next/link';
import type { ColumnDef } from "@tanstack/react-table";
import Input from "@repo/ui/kit/Input";
import Container from "@/components/shared/Container";
import AdaptiveCard from "@/components/shared/AdaptiveCard";
import DataTable from "@/components/shared/DataTable";
import type { UserSummary, UsersFilters } from "@repo/api/users/users.dto";
import { UserIdentity, UserRoles, roleNames } from "./UserIdentity";
import { useUsersList } from "./useUsersList";

const columns: ColumnDef<UserSummary>[] = [
  {
    id: "name",
    header: "نام و نام خانوادگی",
    cell: ({ row }) => (
      <Link href={"/admin/users/" + row.original.id}>
        <UserIdentity user={row.original} />
      </Link>
    ),
  },
  {
    id: "phone",
    header: "شماره موبایل",
    cell: ({ row }) => <bdi dir="ltr">{row.original.phoneNumber}</bdi>,
  },
  {
    id: "roles",
    header: "نقش‌ها",
    cell: ({ row }) => <UserRoles roles={row.original.roles} />,
  },
  {
    id: "details",
    header: "",
    cell: ({ row }) => (
      <Link
        className="font-semibold text-primary whitespace-nowrap"
        href={"/admin/users/" + row.original.id}
      >
        مشاهده جزئیات
      </Link>
    ),
  },
];
export default function UsersList() {
  const { query, filters, changeFilters, search, setSearch } = useUsersList();
  const { data } = query;
  return (
    <Container>
      <AdaptiveCard>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3>
              کاربران{" "}
              {data && (
                <span className="text-sm text-gray-500">
                  ({data.total.toLocaleString("fa-IR")})
                </span>
              )}
            </h3>
            <Link href="/admin/users/roles" className="text-primary font-semibold">
              درخواست‌های نقش
            </Link>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <div className="sm:w-96">
              <Input
                type="search"
                aria-label="جستجوی کاربران"
                placeholder="نام، نام کاربری یا شماره موبایل"
                maxLength={120}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <select
              aria-label="فیلتر نقش"
              className="rounded-xl border bg-white dark:bg-gray-800 px-4 py-2"
              value={filters.role}
              onChange={(event) =>
                changeFilters({
                  role: event.target.value as UsersFilters["role"],
                })
              }
            >
              <option value="">همه نقش‌ها</option>
              {Object.entries(roleNames).map(([key, title]) => (
                <option key={key} value={key}>
                  {title}
                </option>
              ))}
            </select>
          </div>
          {query.isError ? (
            <p role="alert">
              دریافت کاربران انجام نشد.{" "}
              <button className="text-primary" onClick={() => query.refetch()}>
                تلاش مجدد
              </button>
            </p>
          ) : (
            <DataTable
              columns={columns}
              data={data?.items ?? []}
              loading={query.isPending}
              noData={data?.items.length === 0}
              pagingData={{
                pageIndex: filters.page,
                pageSize: filters.pageSize,
                total: data?.total ?? 0,
              }}
              onPaginationChange={(page) => changeFilters({ page })}
              onSelectChange={(pageSize) => changeFilters({ pageSize })}
            />
          )}
        </div>
      </AdaptiveCard>
    </Container>
  );
}
