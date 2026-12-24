"use client";
import { useId, useState, type ReactNode } from "react";
import { Icon } from "@repo/icons";
export default function Accordion({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <section className="rounded-xl border border-gray-400/25">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full p-4 text-start font-semibold rounded-xl hover:bg-gray-400/10"
      >
        {title}
        <Icon
          name="chevron-fat-down"
          size={18}
          className={open ? "rotate-180" : ""}
        />
      </button>
      <div id={id} hidden={!open} className="px-4 pb-4">
        {children}
      </div>
    </section>
  );
}
