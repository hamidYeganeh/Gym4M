"use client";

import type { ReactNode } from "react";
import PanelLoading from "@/features/portal/PanelLoading";
import dynamic from "next/dynamic";
import type { User } from "@/@types/auth";

const AdminApp = dynamic(() => import("./admin-app"), {
  ssr: false,
  loading: PanelLoading,
});

export default function AdminPanel({ user, children }: { user: User; children: ReactNode }) {
  return <AdminApp user={user}>{children}</AdminApp>;
}
