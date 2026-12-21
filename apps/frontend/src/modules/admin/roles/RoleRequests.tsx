"use client";
import KitSelect from "@/components/shared/KitSelect";
import {
  ListTools,
  useRouteValue,
  useOrder,
} from "@/features/portal/ListTools";
import Link from "next/link";
import { useState, useRef } from "react";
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
  const modal = useRef<HTMLDialogElement>(null);
  const [sort, order] = useRouteValue<string>("sort", "");
  const list = useRoleRequests({ page, status, role, sort });
  const details = useRoleDetails(id);
  const item = details.data;
  async function decide(payload: RoleDecisionPayload) {
    try {
      await mutateAsync(payload);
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
    <main className="container mx-auto p-6 space-y-6">
      <Link
        transitionTypes={["nav-back"]}
        href="/admin"
        className="text-primary"
      >
        بازگشت به داشبورد
      </Link>
      <h2>درخواست‌های نقش</h2>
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
          list.data.map((row) => (
            <button
              key={row.id}
              className="w-full grid sm:grid-cols-4 gap-3 p-5 text-start hover:text-primary"
              onClick={() => {
                setId(row.id);
                setReject(false);
                setNotice("");
                modal.current?.showModal();
              }}
            >
              <strong>{row.name}</strong>
              <span>{labels[row.role]}</span>
              <span>{labels[row.status]}</span>
              <time>{new Date(row.submittedAt).toLocaleString("fa-IR")}</time>
            </button>
          ))
        )}
      </div>
      <div className="flex items-center gap-4">
        <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
          قبلی
        </Button>
        {page}
        <Button
          disabled={list.data?.length !== 25}
          onClick={() => setPage(page + 1)}
        >
          بعدی
        </Button>
      </div>
      <dialog
        aria-label="جزئیات درخواست"
        ref={modal}
        onCancel={(e) => {
          if (saving) e.preventDefault();
        }}
        className="m-auto w-full max-w-lg rounded-2xl p-7 backdrop:bg-black/40 space-y-4 break-words"
      >
        {details.error ? (
          <p>دریافت جزئیات انجام نشد.</p>
        ) : !item ? (
          <p>در حال دریافت…</p>
        ) : (
          <>
            <h3>{item.name}</h3>
            <p>
              {item.phoneNumber} · {labels[item.role]} · {labels[item.status]}
            </p>
            <p>{new Date(item.submittedAt).toLocaleString("fa-IR")}</p>
            <p className="whitespace-pre-wrap">{item.description}</p>
            {item.decidedAt && (
              <p>
                بررسی‌کننده {item.reviewer} در{" "}
                {new Date(item.decidedAt).toLocaleString("fa-IR")}
              </p>
            )}
            {item.reason && <p>{item.reason}</p>}
            {item.status === "pending" &&
              (reject ? (
                <RoleRejectionForm saving={saving} onSubmit={decide} />
              ) : (
                <div className="flex gap-3">
                  <Button
                    variant="solid"
                    disabled={saving}
                    onClick={() => decide({ status: "accepted" })}
                  >
                    پذیرش
                  </Button>
                  <Button disabled={saving} onClick={() => setReject(true)}>
                    رد درخواست
                  </Button>
                </div>
              ))}
          </>
        )}
        <p role="status">{notice}</p>
        <Button disabled={saving} onClick={() => modal.current?.close()}>
          بستن
        </Button>
      </dialog>
    </main>
  );
}
