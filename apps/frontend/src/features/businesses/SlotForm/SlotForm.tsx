import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Input from "@repo/ui/kit/Input";
import Button from "@repo/ui/kit/Button";
import { useClubs } from "@repo/api/businesses/businesses.hooks";
import type { Detail, Portal } from "@repo/api/businesses/businesses.dto";
import { date } from "../labels";
import { schema } from "./SlotForm.schema";
import type { Fields } from "./SlotForm.types";
import { payload } from "./SlotForm.mappers";
export default function SlotForm({
  club,
  portal,
  day,
  done,
}: {
  club: Detail;
  portal: Portal;
  day?: string;
  done?: (start: string) => void;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Fields>({
    resolver: zodResolver(schema),
    defaultValues: day
      ? {
          starts: day.length > 10 ? day : day + "T08:00",
          ends: new Date(
            Date.parse((day.length > 10 ? day : day + "T08:00") + "Z") +
              3600000,
          )
            .toISOString()
            .slice(0, 16),
          capacity: "10",
        }
      : {},
  });
  const { change, writable } = useClubs(portal, club.id);
  return (
    <div className="space-y-4">
      {writable &&
        (club.status === "active" ? (
          <form
            className="grid sm:grid-cols-2 gap-4"
            onSubmit={handleSubmit((v) =>
              change.mutate(
                { kind: "slots", id: club.id, body: payload(v) },
                {
                  onSuccess: () => {
                    reset();
                    done?.(v.starts);
                  },
                },
              ),
            )}
          >
            {(["starts", "ends", "capacity", "price"] as const).map((k, i) => (
              <label key={k}>
                {["شروع (تهران)", "پایان (تهران)", "ظرفیت", "قیمت (تومان)"][i]}
                <Input
                  type={i < 2 ? "datetime-local" : "number"}
                  {...register(k)}
                />
              </label>
            ))}
            <Button type="submit" variant="solid" loading={change.isPending}>
              افزودن سانس
            </Button>
            {Object.keys(errors).length > 0 && (
              <p role="alert">زمان آینده، ظرفیت و قیمت معتبر وارد کنید.</p>
            )}
          </form>
        ) : (
          <p>افزودن سانس پس از تأیید باشگاه امکان‌پذیر است.</p>
        ))}
      {change.isError && (
        <p role="alert">زمان تکراری یا نامعتبر است یا دسترسی کافی ندارید.</p>
      )}
      {!day &&
        club.slots.map((s) => (
          <div
            key={s.id}
            className="flex items-center gap-4 flex-wrap border rounded-xl p-4"
          >
            <div className="me-auto">
              <strong>
                {date(s.starts)} تا {date(s.ends)}
              </strong>
              <p>
                {s.booked} رزرو از {s.capacity} •{" "}
                {s.price.toLocaleString("fa-IR")} تومان
              </p>
            </div>
            {s.cancelled
              ? "لغو شده"
              : writable && (
                  <Button
                    disabled={change.isPending}
                    onClick={() => {
                      if (confirm("سانس و همه رزروهای آن لغو شود؟"))
                        change.mutate({
                          kind: "cancel",
                          id: club.id,
                          slot: s.id,
                        });
                    }}
                  >
                    لغو سانس
                  </Button>
                )}
          </div>
        ))}
    </div>
  );
}
