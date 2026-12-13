import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/assets/styles/app.css";

export const metadata: Metadata = {
  title: "Gym4Me | مدیریت",
  icons: { icon: "/gym4me.png" },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div id="portal" className="portal">
      {children}
    </div>
  );
}
