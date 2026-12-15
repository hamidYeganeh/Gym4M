"use client";
import { useSession } from "@repo/api/auth/auth.hooks";
import { useReservations } from "@repo/api/discovery/discovery.hooks";
import { FiArrowUpLeft, FiCalendar } from "react-icons/fi";
import { Press } from "@/components/press";
import { day, time } from "./utils";
import { useShell } from "./shared";
export function NextSession() {
  const { data } = useSession("account");
  const { bookings } = useReservations(data?.user.id ?? "");
  const { open } = useShell();
  const next = bookings.data
    ?.filter(
      (item) =>
        !item.cancelled &&
        !item.admitted &&
        (item.ticket || item.payment === "pending"),
    )
    .at(-1);
  if (!next) return null;
  return (
    <Press tile className="next-session" onClick={() => open("رزروهای من")}>
      <FiCalendar />
      <span>
        <small>
          {next.ticket ? "بلیت آماده ورود" : "تکمیل پرداخت"} •{" "}
          {day(next.starts)}، {time(next.starts)}
        </small>
        <b>{next.name}</b>
      </span>
      <FiArrowUpLeft />
    </Press>
  );
}
