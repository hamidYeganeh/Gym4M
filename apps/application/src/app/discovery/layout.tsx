import { Suspense } from "react";
import { DiscoveryShell } from "@/discovery/shared";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<main>در حال دریافت…</main>}>
      <DiscoveryShell>{children}</DiscoveryShell>
    </Suspense>
  );
}
