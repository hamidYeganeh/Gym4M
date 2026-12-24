"use client";
import { AnimateUIProvider } from "@animate-ui/react/provider";
import { ReducedMotionConfig } from "@animate-ui/react/utils/motion";
import { usePathname } from "next/navigation";
import { PageTransition } from "./animate-ui/components/page-transition";
import type { ReactNode } from "react";

export default function RouteMotion({ children }: { children: ReactNode }) {
  const path = usePathname();
  // The stacked layout owns panel navigation so its header and menu stay still.
  const publicPage = ["/", "/landing", "/account"].includes(path);
  return (
    <AnimateUIProvider tempo={1}>
      <ReducedMotionConfig>
        {publicPage ? (
          <PageTransition className="flex flex-auto flex-col" effect="slide">
            {children}
          </PageTransition>
        ) : (
          children
        )}
      </ReducedMotionConfig>
    </AnimateUIProvider>
  );
}
