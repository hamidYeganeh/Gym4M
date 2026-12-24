"use client";
import Dialog from "@repo/ui/kit/Dialog";
import type { ReactNode } from "react";
function Detail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="text-xs text-gray-500 dark:text-gray-400">{title}</dt>
      <dd className="font-semibold whitespace-pre-wrap break-words">
        {children || "—"}
      </dd>
    </div>
  );
}
const stamp = (time: string) =>
  new Date(time).toLocaleString("fa-IR", {
    timeZone: "Asia/Tehran",
    dateStyle: "medium",
    timeStyle: "medium",
  });
import Records from "@/components/shared/Records";
import Drawer from "@repo/ui/kit/Drawer";
import Card from "@repo/ui/kit/Card";
import KitSelect from "@/components/shared/KitSelect";
import { ListTools, useRouteValue } from "@/features/portal/ListTools";
import Link from "next/link";
import { useState } from "react";
import {
  useRoleRequests,
  useRoleDetails,
  useRoleDecision,
} from "@repo/api/roles/roles.hooks";
import type { RoleFilters } from "@repo/api/roles/roles.dto";
import { ApiError } from "@repo/api/http";
import Button from "@repo/ui/kit/Button";
import { RoleRejectionForm } from "./RoleRejectionForm/RoleRejectionForm";
import type { RoleDecisionPayload } from "./RoleRejectionForm/RoleRejectionForm.types";

const labels: Record<string, string> = {
  pending: "در انتظار بررسی",
  accepted: "پذیرفته‌شده",
  rejected: "ردشده",
  business: "کسب‌وکار",
  coach: "مربی",
};
export default function RoleRequests() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useRouteValue<RoleFilters["status"]>(
    "status",
    "pending",
  );
  const [role, setRole] = useRouteValue<RoleFilters["role"]>("role", "");
  const [id, setId] = useState("");
  const [reject, setReject] = useState(false);
  const [notice, setNotice] = useState("");
  const { mutateAsync, isPending: saving } = useRoleDecision(id);
  function close() {
    if (!saving && !reject) setId("");
  }
  function inspect(key: string) {
    setId(key);
    setReject(false);
    setNotice("");
  }
  const [sort, order] = useRouteValue<string>("sort", "");
  const list = useRoleRequests({ page, status, role, sort });
  const details = useRoleDetails(id);
  const item = details.data;
  async function decide(payload: RoleDecisionPayload) {
    try {
      await mutateAsync(payload);
      setReject(false);
      setNotice("تصمیم ثبت شد.");
    } catch (error) {
      setNotice(
        error instanceof ApiError && error.status === 409
          ? "درخواست تغییر کرده است. جزئیات را بررسی کنید."
          : "ثبت تصمیم تأیید نشد. صفحه را تازه کنید.",
      );
    }
  }
  return (
    <main className="min-w-0 space-y-5">
      <Link
        transitionTypes={["nav-back"]}
        href="/admin"
        className="text-primary"
      >
        بازگشت به داشبورد
      </Link>
      <h2>درخواست‌های نقش</h2>
      <Card>
        <ListTools>
          <KitSelect
            aria-label="وضعیت"
            className="bg-white dark:bg-gray-800 p-3 rounded-xl"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as RoleFilters["status"]);
              setPage(1);
            }}
          >
            {["pending", "accepted", "rejected"].map((s) => (
              <option key={s} value={s}>
                {labels[s]}
              </option>
            ))}
          </KitSelect>
          <KitSelect
            aria-label="نقش"
            className="bg-white dark:bg-gray-800 p-3 rounded-xl"
            value={role}
            onChange={(e) => {
              setRole(e.target.value as RoleFilters["role"]);
              setPage(1);
            }}
          >
            <option value="">همه نقش‌ها</option>
            <option value="business">کسب‌وکار</option>
            <option value="coach">مربی</option>
          </KitSelect>
          <KitSelect
            className="rounded-xl dark:bg-gray-800"
            value={sort}
            onChange={(e) => {
              order(e.target.value);
              setPage(1);
            }}
          >
            <option value="">جدیدترین</option>
            <option value="oldest">قدیمی‌ترین</option>
            <option value="name">نام متقاضی</option>
          </KitSelect>
        </ListTools>
        <div className="rounded-2xl bg-white dark:bg-gray-800 divide-y">
          {list.error ? (
            <p role="alert">دریافت درخواست‌ها انجام نشد.</p>
          ) : !list.data ? (
            <p>در حال دریافت…</p>
          ) : !list.data.length ? (
            <p className="p-6">درخواستی یافت نشد.</p>
          ) : (
            <Records
              rows={list.data}
              fields={[
                [
                  "نام متقاضی",
                  (r) => (
                    <button
                      className="text-primary font-bold cursor-pointer"
                      onClick={() => inspect(r.id)}
                    >
                      {r.name}
                    </button>
                  ),
                ],
                ["نقش", (r) => labels[r.role]],
                [
                  "وضعیت",
                  (r) => (
                    <span className="inline-block rounded-lg bg-primary/10 px-3 py-1 whitespace-nowrap">
                      {labels[r.status]}
                    </span>
                  ),
                ],
                [
                  "تاریخ ثبت",
                  (r) => new Date(r.submittedAt).toLocaleString("fa-IR"),
                ],
                [
                  "",
                  (r) => (
                    <Button size="sm" onClick={() => inspect(r.id)}>
                      جزئیات
                    </Button>
                  ),
                ],
              ]}
            />
          )}
        </div>
        <div className="flex items-center gap-4">
          <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
            قبلی
          </Button>
          {page.toLocaleString("fa-IR")}
          <Button
            disabled={list.data?.length !== 25}
            onClick={() => setPage(page + 1)}
          >
            بعدی
          </Button>
        </div>
      </Card>
      <Drawer
        placement="right"
        width="min(520px,100vw)"
        title="جزئیات درخواست"
        footer={
          item?.status === "pending" && (
            <div dir="rtl" className="grid grid-cols-2 gap-3">
              <Button
                variant="solid"
                loading={saving && !reject}
                disabled={saving}
                onClick={() => decide({ status: "accepted" })}
              >
                پذیرش درخواست
              </Button>
              <Button
                className="!text-error !border-error hover:!bg-error/10"
                disabled={saving}
                onClick={() => {
                  setNotice("");
                  setReject(true);
                }}
              >
                رد درخواست
              </Button>
            </div>
          )
        }
        isOpen={!!id}
        onClose={close}
        onRequestClose={close}
      >
        <div dir="rtl" className="space-y-5 break-words">
          {details.error ? (
            <p>دریافت جزئیات انجام نشد.</p>
          ) : !item ? (
            <p>در حال دریافت…</p>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h4>{item.name}</h4>
                <span
                  className={
                    "px-3 py-1 rounded-full text-sm font-bold " +
                    (item.status === "pending"
                      ? "bg-warning-subtle text-warning"
                      : item.status === "accepted"
                        ? "bg-success-subtle text-success"
                        : "bg-error-subtle text-error")
                  }
                >
                  {labels[item.status]}
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-5 rounded-2xl bg-gray-400/10 p-4">
                <Detail title="شماره موبایل">
                  <bdi dir="ltr">{item.phoneNumber}</bdi>
                </Detail>
                <Detail title="نقش درخواستی">
                  <span className="inline-flex rounded-lg bg-primary/10 px-2 text-primary">
                    {labels[item.role]}
                  </span>
                </Detail>
                <div className="col-span-full">
                  <Detail title="زمان ثبت به وقت تهران">
                    {stamp(item.submittedAt)}
                  </Detail>
                </div>
              </dl>
              {item.applications?.map((app, index) => (
                <section key={index} className="space-y-4 border-t pt-5">
                  <h5>اطلاعات کسب‌وکار</h5>
                  <dl className="grid grid-cols-2 gap-5">
                    <Detail title="نام مجموعه">{app.businessName}</Detail>
                    <Detail title="شهر">{app.city}</Detail>
                    <Detail title="نام مالک">{app.ownerName}</Detail>
                    <Detail title="زمان ارسال">{stamp(app.createdAt)}</Detail>
                    <div className="col-span-full">
                      <Detail title="توضیحات">{app.description}</Detail>
                    </div>
                  </dl>
                </section>
              ))}
              {!item.applications?.some(
                (app) =>
                  [app.businessName, app.city, app.description].join("\n") ===
                  item.description,
              ) && (
                <dl>
                  <Detail title="شرح درخواست">{item.description}</Detail>
                </dl>
              )}
              {item.decidedAt && (
                <dl className="space-y-4 border-t pt-5">
                  <Detail title="زمان بررسی">{stamp(item.decidedAt)}</Detail>
                  <Detail title="شناسه بررسی‌کننده">{item.reviewer}</Detail>
                  {item.reason && (
                    <Detail title="دلیل رد">{item.reason}</Detail>
                  )}
                </dl>
              )}
            </>
          )}
          <p role="status">{notice}</p>
        </div>
      </Drawer>
      <Dialog
        isOpen={reject}
        onClose={() => {
          if (!saving) setReject(false);
        }}
        onRequestClose={() => {
          if (!saving) setReject(false);
        }}
      >
        {reject && (
          <div dir="rtl" className="space-y-5">
            <h4>رد درخواست {item?.name}</h4>
            <RoleRejectionForm saving={saving} onSubmit={decide} />
            {notice && (
              <p role="alert" className="text-error">
                {notice}
              </p>
            )}
          </div>
        )}
      </Dialog>
    </main>
  );
}
