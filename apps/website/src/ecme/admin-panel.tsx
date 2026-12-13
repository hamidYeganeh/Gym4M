"use client";

import dynamic from "next/dynamic";
import type { User } from "@/ecme/@types/auth";

const AdminApp = dynamic(() => import("./admin-app"), {
  ssr: false,
  loading: () => <p role="status" className="p-6">Loading admin panel...</p>,
});

export default function AdminPanel({ user }: { user: User }) {
  return <AdminApp user={user} />;
}
