import type { ReactNode } from "react";
import Side from "@/ecme/components/layouts/AuthLayout/Side";

export default function BusinessAuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col [&>div]:flex-1">
      <Side>{children}</Side>
    </div>
  );
}
