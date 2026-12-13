import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/ecme/assets/styles/app.css";


export const metadata: Metadata = {
  title: "Gym4Me | مدیریت",
  icons: { icon: "/gym4me.png" },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div id="ecme-admin" className="ecme-admin">
      {children}
    </div>
  );
}
