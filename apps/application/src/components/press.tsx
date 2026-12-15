"use client";
import { motion, type HTMLMotionProps } from "motion/react";
import {
  useShouldReduceMotion,
  useTempoTransition,
  spring,
  scale,
} from "@animate-ui/react/utils/motion";
export function Press({
  tile,
  ...props
}: HTMLMotionProps<"button"> & { tile?: boolean }) {
  const reduced = useShouldReduceMotion();
  const transition = useTempoTransition(spring.press);
  return (
    <motion.button
      {...props}
      transition={transition}
      whileTap={
        reduced
          ? { opacity: 0.75 }
          : { scale: tile ? scale.choice : scale.press }
      }
    />
  );
}
