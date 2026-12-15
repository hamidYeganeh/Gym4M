import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Gym4Me | ورزشکار و مربی",
    short_name: "Gym4Me",
    start_url: "/discovery",
    display: "standalone",
    lang: "fa",
    dir: "rtl",
    background_color: "#0a100f",
    theme_color: "#0a100f",
    icons: [{ src: "/mark.svg", sizes: "any", type: "image/svg+xml" }],
    shortcuts: [
      { name: "برنامه مربی", url: "/discovery/coach/today" },
      { name: "رزروهای من", url: "/discovery?bookings=1" },
    ],
  };
}
