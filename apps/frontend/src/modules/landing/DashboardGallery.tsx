"use client";

import { useState } from "react";
import Link from "next/link";
import { Preview } from "./Preview";

const dashboards = [
  { slug: "ecommerce", name: "فروش", image: "dashboardEcommerce" },
  { slug: "analytic", name: "تحلیل داده‌ها", image: "dashboardAnalytic" },
  { slug: "project", name: "پروژه‌ها", image: "dashboardProject" },
  { slug: "marketing", name: "بازاریابی", image: "dashboardMarketing" },
];

export function DashboardGallery() {
  const [selected, select] = useState(dashboards[0]!);
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 text-center">
      <div className="mb-7 flex flex-wrap justify-center gap-2">
        {dashboards.map((item) => (
          <button
            type="button"
            key={item.slug}
            aria-pressed={selected === item}
            onClick={() => select(item)}
            className="rounded-full border border-foreground/15 px-5 py-2 text-sm font-bold hover:border-primary aria-pressed:bg-primary aria-pressed:text-black"
          >
            {item.name}
          </button>
        ))}
      </div>
      <Preview
        path={"demo/" + selected.image}
        title={"نمونه داشبورد " + selected.name}
      />
      <Link
        className="mt-6 inline-block font-bold text-primary"
        href={"/admin/dashboards/" + selected.slug}
      >
        مشاهده داشبورد {selected.name} با حساب مدیریت ←
      </Link>
    </section>
  );
}
