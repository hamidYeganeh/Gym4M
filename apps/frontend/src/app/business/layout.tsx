import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/ecme/assets/styles/app.css";


export const metadata: Metadata = {
  title: "Gym4Me | کسب‌وکار",
  icons: { icon: "/gym4me.png" },
};

export default function BusinessLayout({ children }: { children: ReactNode }) {
  return (
    <div id="ecme-admin" className="ecme-admin">
      {children}
    </div>
  );
}
