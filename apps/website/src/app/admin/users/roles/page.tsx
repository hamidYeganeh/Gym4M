"use client";
import { useState, useRef } from "react";
import {
  useRoleRequests,
  useRoleDetails,
  useRoleDecision,
} from "@repo/api/roles/roles.hooks";
import type { RoleFilters } from "@repo/api/roles/roles.dto";
import { ApiError } from "@repo/api/http";
import Button from "@repo/ui/kit/Button";
import { RoleRejectionForm } from "@/components/admin/RoleRejectionForm/RoleRejectionForm";
import type { RoleDecisionPayload } from "@/components/admin/RoleRejectionForm/RoleRejectionForm.types";

export default function Page() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<RoleFilters["status"]>("pending");
  const [role, setRole] = useState<RoleFilters["role"]>("");
  const [id, setId] = useState("");
  const [reject, setReject] = useState(false);
  const [notice, setNotice] = useState("");
  const { mutateAsync, isPending: saving } = useRoleDecision(id);
  const modal = useRef<HTMLDialogElement>(null);
  const list = useRoleRequests({ page, status, role });
  const details = useRoleDetails(id);
  const item = details.data;
  async function decide(payload: RoleDecisionPayload) {
    try {
      await mutateAsync(payload);
      setNotice("Decision recorded.");
    } catch (error) {
      setNotice(
        error instanceof ApiError && error.status === 409
          ? "The request changed. Review the current details."
          : "Unable to verify the decision. Refresh before retrying.",
      );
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
            setStatus(e.target.value as RoleFilters["status"]);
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
            setRole(e.target.value as RoleFilters["role"]);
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
                <RoleRejectionForm saving={saving} onSubmit={decide} />
              ) : (
                <div className="flex gap-3">
                  <Button
                    variant="solid"
                    disabled={saving}
                    onClick={() => decide({ status: "accepted" })}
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
