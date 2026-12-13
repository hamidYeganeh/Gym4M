import { Inter } from "next/font/google";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/ecme/assets/styles/app.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Gym4Me Business",
  icons: { icon: "/ecme-favicon.ico" },
};

export default function BusinessLayout({ children }: { children: ReactNode }) {
  return (
    <div id="ecme-admin" className={"ecme-admin " + inter.className}>
      {children}
    </div>
  );
}
