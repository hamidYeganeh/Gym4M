"use client";
import {
  Highlight,
  HighlightItem,
} from "@animate-ui/react/primitives/effects/highlight";
import {
  spring,
  scale,
  useTempoTransition,
  useShouldReduceMotion,
} from "@animate-ui/react/utils/motion";
import { motion } from "motion/react";
import Link from "next/link";
import { FiGrid, FiCompass, FiCalendar, FiHeart, FiUser } from "react-icons/fi";
import { list } from "@/discovery/utils";

const destinations = [
  { label: "خانه", icon: FiGrid, url: "/discovery" },
  { label: "کاوش", icon: FiCompass, url: list },
  { label: "رزروهای من", icon: FiCalendar },
  { label: "ذخیره‌ها", icon: FiHeart, url: list + "?saved=1" },
  { label: "حساب من", icon: FiUser },
];
const MotionLink = motion.create(Link);
export function BottomNavigation({
  current,
  open,
}: {
  current: string;
  open: (view: string) => void;
}) {
  const press = useTempoTransition(spring.press);
  const selection = useTempoTransition(spring.selection);
  const reduce = useShouldReduceMotion();
  const feedback = {
    animate: { transform: "scale(1)" },
    whileTap: reduce ? undefined : { transform: "scale(" + scale.press + ")" },
    transition: press,
  };
  return (
    <nav aria-label="ناوبری اصلی">
      <Highlight
        controlledItems
        value={current}
        click={false}
        transition={selection}
        className="indicator"
      >
        {destinations.map(({ label, url, icon: Icon }) => {
          const selected = current === (url || label);
          const content = (
            <span>
              <Icon aria-hidden />
              <span className="sr-only">{label}</span>
            </span>
          );
          return (
            <HighlightItem key={label} value={url || label}>
              {url ? (
                <MotionLink
                  href={url}
                  aria-current={selected ? "page" : undefined}
                  {...feedback}
                >
                  {content}
                </MotionLink>
              ) : (
                <motion.button
                  aria-haspopup="dialog"
                  aria-expanded={selected}
                  onClick={() => open(label)}
                  {...feedback}
                >
                  {content}
                </motion.button>
              )}
            </HighlightItem>
          );
        })}
      </Highlight>
    </nav>
  );
}
