"use client";

import { useTheme } from "next-themes";
import { LuMoon, LuSun } from "react-icons/lu";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      aria-label="تغییر حالت روشن و تاریک"
      className="rounded-full border border-foreground/15 p-3 hover:border-primary"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <LuSun className="hidden dark:block" />
      <LuMoon className="dark:hidden" />
    </button>
  );
}
