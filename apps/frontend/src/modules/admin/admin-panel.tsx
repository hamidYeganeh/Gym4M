"use client";

import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import type { User } from "@/@types/auth";

const AdminApp = dynamic(() => import("./admin-app"), {
  ssr: false,
  loading: () => <p role="status" className="p-6">در حال بارگذاری پنل مدیریت…</p>,
});

export default function AdminPanel({ user, children }: { user: User; children: ReactNode }) {
  return <AdminApp user={user}>{children}</AdminApp>;
}
