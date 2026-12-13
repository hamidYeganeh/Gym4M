import { PageTransition } from "@/components/animate-ui/components/page-transition";
import type { ReactNode } from "react";
import Side from "@/ecme/components/layouts/AuthLayout/Side";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col [&>div]:flex-1">
      <Side>
        <PageTransition effect="slide">{children}</PageTransition>
      </Side>
    </div>
  );
}
