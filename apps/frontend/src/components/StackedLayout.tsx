"use client";
import type { ReactNode } from "react";
import LayoutBase from "@/ecme/components/template/LayoutBase";
import { LAYOUT_STACKED_SIDE } from "@/ecme/constants/theme.constant";
import { PageTransition } from "@/components/animate-ui/components/page-transition";

export function StackedLayout({
  navigation,
  header,
  children,
}: {
  navigation: ReactNode;
  header: ReactNode;
  children: ReactNode;
}) {
  return (
    <LayoutBase
      type={LAYOUT_STACKED_SIDE}
      className="app-layout-stacked-side flex flex-auto flex-col"
    >
      <div className="flex flex-auto min-w-0">
        {navigation}
        <div className="flex flex-col flex-auto min-h-screen min-w-0 relative w-full">
          {header}
          <PageTransition
            effect="slide"
            className="h-full flex flex-auto flex-col"
          >
            {children}
          </PageTransition>
        </div>
      </div>
    </LayoutBase>
  );
}
