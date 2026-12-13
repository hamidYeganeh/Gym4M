"use client";
import { useState, useRef } from "react";
import useSWR from "swr";
import Button from "@repo/ui/kit/Button";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

type Row = {
  id: string;
  name: string;
  role: string;
  submittedAt: string;
  status: string;
};
type Details = Row & {
  phoneNumber: string;
  description: string;
  decidedAt?: string;
  reviewer?: string;
  reason?: string;
};
const api = "/api/v1/admin/users/roles";
async function load(url: string) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw Error();
  return response.json();
}
export default function Page() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("pending");
  const [role, setRole] = useState("");
  const [id, setId] = useState("");
  const [reject, setReject] = useState(false);
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const list = useSWR<Row[]>(
    api + "?page=" + page + "&status=" + status + (role ? "&role=" + role : ""),
    load,
  );
  const details = useSWR<Details>(id ? api + "/" + id : null, load);
  const item = details.data;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(
      z.object({
        reason: z.string().trim().min(1, "Enter a rejection reason.").max(500),
      }),
    ),
  });
  async function decide(reason?: string) {
    setSaving(true);
    try {
      const res = await fetch(api + "/" + id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "X-Gym4Me-Auth": "1" },
        body: JSON.stringify({
          status: reason ? "rejected" : "accepted",
          reason,
        }),
      });
      if (!res.ok && res.status !== 409) throw Error();
      setNotice(
        res.ok
          ? "Decision recorded."
          : "The request changed. Review the current details.",
      );
      await Promise.all([details.mutate(), list.mutate()]);
    } catch {
      setNotice("Unable to verify the decision. Refresh before retrying.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <main className="container mx-auto p-6 space-y-6">
      <a href="/admin" className="text-primary">
        Back to dashboard
      </a>
      <h2>Role requests</h2>
      <div className="flex gap-4">
        <select
          aria-label="Status"
          className="bg-white p-3 rounded-xl"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          {["pending", "accepted", "rejected"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Role"
          className="bg-white p-3 rounded-xl"
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All roles</option>
          <option value="business">Business</option>
          <option value="coach">Coach</option>
        </select>
      </div>
      <div className="rounded-2xl bg-white dark:bg-gray-800 divide-y">
        {list.error ? (
          <p role="alert">Could not load requests.</p>
        ) : !list.data ? (
          <p>Loading...</p>
        ) : !list.data.length ? (
          <p className="p-6">No requests found.</p>
        ) : (
          list.data.map((row) => (
            <button
              key={row.id}
              className="w-full grid sm:grid-cols-4 gap-3 p-5 text-left hover:text-primary"
              onClick={() => {
                setId(row.id);
                setReject(false);
                reset();
                setNotice("");
                modal.current?.showModal();
              }}
            >
              <strong>{row.name}</strong>
              <span>{row.role}</span>
              <span>{row.status}</span>
              <time>{new Date(row.submittedAt).toLocaleString()}</time>
            </button>
          ))
        )}
      </div>
      <div className="flex items-center gap-4">
        <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
          Previous
        </Button>
        {page}
        <Button
          disabled={list.data?.length !== 25}
          onClick={() => setPage(page + 1)}
        >
          Next
        </Button>
      </div>
      <dialog
        aria-label="Request details"
        ref={modal}
        onCancel={(e) => {
          if (saving) e.preventDefault();
        }}
        className="m-auto w-full max-w-lg rounded-2xl p-7 backdrop:bg-black/40 space-y-4 break-words"
      >
        {details.error ? (
          <p>Unable to load details.</p>
        ) : !item ? (
          <p>Loading...</p>
        ) : (
          <>
            <h3>{item.name}</h3>
            <p>
              {item.phoneNumber} · {item.role} · {item.status}
            </p>
            <p>{new Date(item.submittedAt).toLocaleString()}</p>
            <p className="whitespace-pre-wrap">{item.description}</p>
            {item.decidedAt && (
              <p>
                Reviewed by {item.reviewer} on{" "}
                {new Date(item.decidedAt).toLocaleString()}
              </p>
            )}
            {item.reason && <p>{item.reason}</p>}
            {item.status === "pending" &&
              (reject ? (
                <form
                  className="space-y-3"
                  onSubmit={handleSubmit((v) => decide(v.reason))}
                >
                  <label htmlFor="reason">
                    Rejection reason will be sent by SMS
                  </label>
                  <textarea
                    className="border rounded-xl w-full p-3"
                    id="reason"
                    maxLength={500}
                    {...register("reason")}
                  />
                  <p role="alert">{errors.reason?.message}</p>
                  <Button disabled={saving} type="submit" variant="solid">
                    Confirm rejection
                  </Button>
                </form>
              ) : (
                <div className="flex gap-3">
                  <Button
                    variant="solid"
                    disabled={saving}
                    onClick={() => decide()}
                  >
                    Accept
                  </Button>
                  <Button disabled={saving} onClick={() => setReject(true)}>
                    Reject
                  </Button>
                </div>
              ))}
          </>
        )}
        <p role="status">{notice}</p>
        <Button disabled={saving} onClick={() => modal.current?.close()}>
          Close
        </Button>
      </dialog>
    </main>
  );
}
