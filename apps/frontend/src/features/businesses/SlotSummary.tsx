import KitSelect from "@/components/shared/KitSelect";
import {
  ListTools,
  useRouteValue,
  useOrder,
} from "@/features/portal/ListTools";
import type { Detail } from "@repo/api/businesses/businesses.dto";
import { downloadRows } from "./download";
import { date } from "./labels";
import Button from "@repo/ui/kit/Button";

function exportSlots(slots: Detail["slots"]) {
  return downloadRows(
    [
      ["شروع", "پایان", "ظرفیت", "رزرو فعال", "ظرفیت آزاد", "درصد اشغال"],
      ...slots.map((s) => [
        date(s.starts),
        date(s.ends),
        String(s.capacity),
        String(s.booked),
        String(s.capacity - s.booked),
        ((100 * s.booked) / s.capacity).toFixed(1),
      ]),
    ],
    "capacity",
  );
}

export default function SlotSummary({ slots }: { slots: Detail["slots"] }) {
  const [scope, setScope] = useRouteValue<string>("capacity", "");
  const visible = slots.filter(
    (s) =>
      !scope ||
      (scope === "full" ? s.booked >= s.capacity : s.booked < s.capacity),
  );
  const capacity = slots.reduce((sum, s) => sum + s.capacity, 0);
  const booked = slots.reduce((sum, s) => sum + s.booked, 0);
  const occupancy = capacity
    ? (booked / capacity).toLocaleString("fa-IR", {
        style: "percent",
        maximumFractionDigits: 1,
      })
    : "—";
  return (
    <section
      aria-label="گزارش ظرفیت"
      className="flex flex-wrap items-center gap-5 rounded-xl border p-4"
    >
      <div className="grow">
        <h6>اشغال ظرفیت در بازه تقویم • {occupancy}</h6>
        <p className="mt-1">
          {slots.length.toLocaleString("fa-IR")} سانس •{" "}
          {booked.toLocaleString("fa-IR")} رزرو فعال از{" "}
          {capacity.toLocaleString("fa-IR")} ظرفیت
        </p>
        <p className="text-xs">رزروهای در مهلت پرداخت هم محاسبه می‌شوند.</p>
      </div>
      <ListTools
        exportOnly
        disabled={!visible.length}
        download={() => exportSlots(visible)}
      >
        <KitSelect value={scope} onChange={(e) => setScope(e.target.value)}>
          <option value="">کل بازه تقویم</option>
          <option value="full">تکمیل ظرفیت</option>
          <option value="free">دارای ظرفیت</option>
        </KitSelect>
      </ListTools>
    </section>
  );
}
