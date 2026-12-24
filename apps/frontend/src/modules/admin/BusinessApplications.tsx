"use client";
import Records from "@/components/shared/Records";
import { useState } from "react";
import { useSession } from "@repo/api/auth/auth.hooks";
import { useApplications } from "@repo/api/business-applications/business-applications.hooks";
import { usePermissions } from "@repo/api/users/users.hooks";
import Button from "@repo/ui/kit/Button";

export default function Applications() {
  const user = useSession("admin").data?.user.id ?? "";
  const [page, setPage] = useState(1);
  const { list, review } = useApplications(user, page);
  const can = usePermissions();
  return (
    <main dir="rtl" className="space-y-5">
      <h3>درخواست‌های همکاری</h3>
      {list.isPending ? (
        <p>در حال دریافت…</p>
      ) : list.isError ? (
        <p role="alert">دریافت درخواست‌ها ممکن نشد.</p>
      ) : !list.data.items.length ? (
        <p>درخواستی ثبت نشده است.</p>
      ) : (
        <Records
          rows={list.data.items}
          fields={[
            ["مجموعه", (r) => <b>{r.businessName}</b>],
            ["مالک", (r) => r.ownerName],
            [
              "تلفن",
              (r) => (
                <a dir="ltr" href={"tel:" + r.phone}>
                  {r.phone}
                </a>
              ),
            ],
            ["شهر", (r) => r.city],
            ["شرح", (r) => r.description],
            ["ثبت", (r) => new Date(r.createdAt).toLocaleString("fa-IR")],
            [
              "وضعیت",
              (r) =>
                r.reviewedAt
                  ? "بررسی شده"
                  : can("businesses") && (
                      <Button
                        size="sm"
                        disabled={review.isPending}
                        loading={review.isPending && review.variables === r.id}
                        onClick={() => review.mutate(r.id)}
                      >
                        ثبت بررسی
                      </Button>
                    ),
            ],
          ]}
        />
      )}
      {review.isError && <p role="alert">ثبت بررسی انجام نشد.</p>}
      <div className="flex gap-2">
        <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
          قبلی
        </Button>
        <Button
          disabled={!list.data?.hasMore}
          onClick={() => setPage(page + 1)}
        >
          بعدی
        </Button>
      </div>
    </main>
  );
}
