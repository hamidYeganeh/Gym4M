"use client";
import { useLayoutEffect, useRef } from "react";
import { useAnimate } from "motion/react";
import {
  transition,
  useTempoTransition,
  useShouldReduceMotion,
} from "@animate-ui/react/utils/motion";

// Apply the Animate UI slide to the incoming route directly. Native view
// snapshots blanked both layers in Chrome, including the persistent dock.
const slide = transition.menu;
export function PageTransition({
  pageKey,
  children,
}: {
  pageKey: string;
  children: React.ReactNode;
}) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const previous = useRef(pageKey);
  const reduce = useShouldReduceMotion();
  const timing = useTempoTransition(slide);
  useLayoutEffect(() => {
    if (previous.current === pageKey) return;
    const back = previous.current.startsWith(pageKey);
    previous.current = pageKey;
    const node = scope.current;
    const controls = animate(
      node,
      {
        opacity: [0.55, 1],
        transform: reduce
          ? ["none", "none"]
          : [back ? "translateY(-8px)" : "translateY(8px)", "none"],
      },
      {
        ...timing,
        onComplete: () => {
          node.style.removeProperty("transform");
        },
      },
    );
    return () => controls.complete();
  }, [pageKey, scope, animate, reduce, timing]);
  return <div className="route" ref={scope}>{children}</div>;
}
