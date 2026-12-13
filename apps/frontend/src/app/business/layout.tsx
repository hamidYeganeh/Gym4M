import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/assets/styles/app.css";

export const metadata: Metadata = {
  title: "Gym4Me | کسب‌وکار",
  icons: { icon: "/gym4me.png" },
};

export default function BusinessLayout({ children }: { children: ReactNode }) {
  return (
    <div id="portal" className="portal">
      {children}
    </div>
  );
}
