"use client";
import {
  ListTools,
  useRouteValue,
  usePagedList,
} from "@/features/portal/ListTools";
import Link from "next/link";
import { useQueue } from "@repo/api/account/account.hooks";
import { DecisionForm } from "./DecisionForm/DecisionForm";
export default function Requests() {
  const q = useQueue();
  const [term, search] = useRouteValue<string>("q", "");
  const page = usePagedList(
    (q.data ?? []).filter((t) => t.details.includes(term)),
    (t) => t.details,
    "request",
  );
  return (
    <main className="space-y-4">
      <h2>درخواست‌های حساب</h2>
      <p>پس از رسیدگی، نتیجه را ثبت کنید. این فرم فقط پاسخ را ثبت می‌کند.</p>
      <ListTools>
        <input
          className="rounded-xl bg-gray-100 dark:bg-gray-800 p-3"
          placeholder="شرح درخواست"
          value={term}
          onChange={(e) => search(e.target.value)}
        />
      </ListTools>
      {page.controls}
      {q.isError
        ? "دریافت ناموفق بود"
        : q.isPending
          ? "در حال دریافت…"
          : !q.data.length
            ? "درخواست بازی وجود ندارد."
            : page.data.map((t) => (
                <section
                  className="max-w-xl space-y-3 rounded-xl border p-5"
                  key={t.id}
                >
                  <Link
                    className="text-primary"
                    href={"/admin/users/" + t.user_id}
                  >
                    {
                      { export: "خروجی", correct: "اصلاح", delete: "حذف" }[
                        t.kind
                      ]
                    }{" "}
                    · مشاهده کاربر
                  </Link>
                  <p>{t.details}</p>
                  <DecisionForm id={t.id} />
                </section>
              ))}
    </main>
  );
}
