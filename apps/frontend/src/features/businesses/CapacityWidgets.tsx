"use client";
// Adapted from Watermelon UI, widgets 6 and 9 (MIT).
// https://ui.watermelon.sh/blocks/widget
import { motion, useReducedMotion } from "motion/react";
import type { Detail } from "@repo/api/businesses/businesses.dto";
import Card from "@repo/ui/kit/Card";
import { date } from "./labels";

export function ProgressTrackerWidget({ ratio }: { ratio: number }) {
  const reduced = useReducedMotion();
  const filled = Math.round(ratio * 32);
  return (
    <div aria-hidden className="mt-5 flex h-7 gap-1">
      {Array.from({ length: 32 }, (_, i) => (
        <motion.div
          key={i}
          initial={reduced ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.3, delay: reduced ? 0 : i * 0.012 }}
          className={
            "origin-bottom flex-1 rounded-sm " +
            (i < filled ? "bg-primary" : "bg-gray-400/20")
          }
        />
      ))}
    </div>
  );
}
export function EngagementsWidget({ club }: { club: Detail }) {
  const reduced = useReducedMotion();
  const day = (time: string) =>
    new Date(time).toLocaleDateString("sv-SE", { timeZone: "Asia/Tehran" });
  const slots = club.slots
    .filter((s) => !s.cancelled && day(s.starts) === day(club.asOf))
    .reverse();
  if (!slots.length) return null;
  const total = slots.reduce((count, s) => count + s.capacity, 0);
  const used = slots.reduce((count, s) => count + s.booked, 0);
  return (
    <Card>
      <div className="flex flex-wrap gap-5 items-center">
        <div>
          <h5>اشغال سانس‌های امروز</h5>
          <h2 className="my-2">
            {(used / total).toLocaleString("fa-IR", { style: "percent" })}
          </h2>
          <p>
            {used.toLocaleString("fa-IR")} رزرو از{" "}
            {total.toLocaleString("fa-IR")} ظرفیت
          </p>
        </div>
        <div className="flex items-end grow gap-2 h-28 overflow-x-auto min-w-0 max-w-full">
          {slots.map((slot, i) => (
            <div
              key={slot.id}
              title={
                date(slot.starts) + " • " + slot.booked + " / " + slot.capacity
              }
              className="flex-1 min-w-10 h-full flex flex-col gap-1 text-center text-xs"
            >
              <div className="flex items-end grow rounded-md bg-primary/10 overflow-hidden">
                <motion.div
                  initial={reduced ? false : { height: 0 }}
                  animate={{
                    height: (slot.booked / slot.capacity) * 100 + "%",
                  }}
                  transition={{
                    delay: reduced ? 0 : Math.min(i, 12) * 0.03,
                    duration: reduced ? 0 : 0.45,
                  }}
                  className="w-full bg-primary border-t-2 border-primary"
                />
              </div>
              {new Date(slot.starts).toLocaleTimeString("fa-IR", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Asia/Tehran",
              })}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
