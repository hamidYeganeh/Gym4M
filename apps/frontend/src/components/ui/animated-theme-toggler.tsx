"use client";
import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from "react";
import { flushSync } from "react-dom";
import { TbMoon, TbSun } from "@repo/icons";

export type TransitionVariant =
  | "circle"
  | "square"
  | "triangle"
  | "diamond"
  | "hexagon"
  | "rectangle"
  | "star";
type Theme = "light" | "dark";
type Props = ComponentPropsWithoutRef<"button"> & {
  duration?: number;
  variant?: TransitionVariant;
  fromCenter?: boolean;
  theme?: Theme;
  onThemeChange?: (theme: Theme) => void;
};

function reveal(
  variant: TransitionVariant,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const px = Math.max(x, width - x),
    py = Math.max(y, height - y);
  const radius = Math.hypot(px, py);
  const point = (a: number, b: number) =>
    `${(100 * a) / width}% ${(100 * b) / height}%`;
  if (variant === "circle")
    return [
      `circle(0% at ${point(x, y)})`,
      `circle(${(100 * radius * Math.SQRT2) / Math.hypot(width, height)}% at ${point(x, y)})`,
    ];
  const polygon = (points: string[]) => "polygon(" + points.join(", ") + ")";
  if (variant === "square" || variant === "rectangle") {
    const dx = variant === "square" ? Math.max(px, py) : px,
      dy = variant === "square" ? dx : py;
    return [
      polygon(Array(4).fill(point(x, y))),
      polygon([
        point(x - dx, y - dy),
        point(x + dx, y - dy),
        point(x + dx, y + dy),
        point(x - dx, y + dy),
      ]),
    ];
  }
  const count = { triangle: 3, diamond: 4, hexagon: 6, star: 10 }[variant];
  const vertices = (r: number) =>
    polygon(
      Array.from({ length: count }, (_, i) => {
        const angle = (2 * Math.PI * i) / count - Math.PI / 2;
        const distance = variant === "star" && i % 2 ? r * 0.42 : r;
        return point(
          x + distance * Math.cos(angle),
          y + distance * Math.sin(angle),
        );
      }),
    );
  const end =
    radius *
    (variant === "triangle"
      ? 2.2
      : variant === "star"
        ? Math.SQRT2 * 1.03
        : Math.SQRT2);
  return [
    vertices(variant === "star" ? Math.max(2, end * 0.025) : 0),
    vertices(end),
  ];
}

export function AnimatedThemeToggler({
  theme,
  onThemeChange,
  duration = 400,
  variant = "circle",
  fromCenter = false,
  onClick,
  ...props
}: Props) {
  const [local, setLocal] = useState<Theme>("light");
  const [mounted,setMounted]=useState(false);
  useEffect(()=>setMounted(true),[]);
  const active = useRef<ViewTransition | null>(null);
  const dark = mounted && (theme ?? local) === "dark";
  useEffect(() => {
    if (theme) return;
    const root = document.documentElement;
    const sync = () =>
      setLocal(root.classList.contains("dark") ? "dark" : "light");
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [theme]);
  useEffect(() => () => active.current?.skipTransition(), []);
  function toggle(button: HTMLButtonElement) {
    const root = document.documentElement;
    if (active.current || root.dataset.magicuiThemeVt === "active") return;
    const next = dark ? "light" : "dark";
    const apply = () => {
      root.classList.toggle("dark", next === "dark");
      if (!theme) {
        setLocal(next);
        try {
          localStorage.setItem("theme", next);
        } catch {}
      }
      onThemeChange?.(next);
    };
    const width = innerWidth,
      height = innerHeight;
    if (
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !width ||
      !height ||
      duration <= 0
    ) {
      apply();
      return;
    }
    const { top, left, width: w, height: h } = button.getBoundingClientRect();
    const clipPath = reveal(
      variant,
      fromCenter ? width / 2 : left + w / 2,
      fromCenter ? height / 2 : top + h / 2,
      width,
      height,
    );
    root.dataset.magicuiThemeVt = "active";
    root.style.setProperty(
      "--magicui-theme-toggle-vt-duration",
      duration + "ms",
    );
    root.style.setProperty("--magicui-theme-vt-clip-from", clipPath[0]);
    let animation: Animation | undefined;
    const cleanup = () => {
      animation?.cancel();
      active.current = null;
      delete root.dataset.magicuiThemeVt;
      root.style.removeProperty("--magicui-theme-toggle-vt-duration");
      root.style.removeProperty("--magicui-theme-vt-clip-from");
    };
    try {
      const transition = document.startViewTransition(() => flushSync(apply));
      active.current = transition;
      transition.ready
        .then(() => {
          if (active.current === transition)
            animation = root.animate(
              { clipPath },
              {
                duration,
                easing: variant === "star" ? "linear" : "ease-in-out",
                fill: "forwards",
                pseudoElement: "::view-transition-new(root)",
              },
            );
        })
        .catch(() => transition.skipTransition());
      transition.finished.then(cleanup, cleanup);
    } catch {
      cleanup();
      apply();
    }
  }
  return (
    <button
      type="button"
      aria-label="تغییر پوسته"
      aria-pressed={dark}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggle(event.currentTarget);
      }}
    >
      {dark ? <TbSun size={22} /> : <TbMoon size={22} />}
    </button>
  );
}
