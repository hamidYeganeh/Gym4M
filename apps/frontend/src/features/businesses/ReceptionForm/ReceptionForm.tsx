import KitSelect from "@/components/shared/KitSelect";
import { Controller as SelectController } from "react-hook-form";
import { useState } from "react";
import ActionDialog from "../ActionDialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Button from "@repo/ui/kit/Button";
import Input from "@repo/ui/kit/Input";
import type { Detail, Portal } from "@repo/api/businesses/businesses.dto";
import { useClubs } from "@repo/api/businesses/businesses.hooks";
import { date, filter } from "../labels";
import { schema } from "./ReceptionForm.schema";
import { payload } from "./ReceptionForm.mappers";
import type { Fields } from "./ReceptionForm.types";
import { readTicket } from "./readTicket";
const titles = {
  desk: "ثبت رزرو حضوری",
  staff: "به‌روزرسانی دسترسی",
  admit: "ثبت ورود",
};
export function ReceptionForm({
  club,
  portal,
  action,
}: {
  club: Detail;
  portal: Portal;
  action: Fields["action"];
}) {
  const {
    register,
    control: selectControl,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors },
  } = useForm<Fields>({
    resolver: zodResolver(schema),
    defaultValues: { action },
  });
  const [pending, review] = useState<Fields | null>(null);
  const slot =
    pending?.action === "desk"
      ? club.slots.find((s) => s.id === pending.slot)
      : undefined;
  const { change } = useClubs(portal, club.id);
  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit((v) => {
        change.reset();
        review(v);
      })}
    >
      {pending && (
        <ActionDialog
          title={titles[pending.action]}
          busy={change.isPending}
          close={() => review(null)}
          submit={() =>
            change.mutate(payload(club.id, pending), {
              onSuccess: () => {
                review(null);
                reset();
              },
              onError: () => review(null),
            })
          }
        >
          {pending.action === "desk" ? (
            <>
              <p>
                {pending.phone} •{" "}
                {slot ? date(slot.starts) : "سانس در دسترس نیست"}
              </p>
              <p>
                دریافت {slot?.price.toLocaleString("fa-IR")} تومان در محل را
                تأیید می‌کنید؟
              </p>
            </>
          ) : pending.action === "staff" ? (
            <p>
              {pending.phone} •{" "}
              {
                {
                  reception: "پذیرش",
                  manager: "مدیر باشگاه",
                  remove: "حذف دسترسی",
                }[pending.level]
              }
            </p>
          ) : (
            <p>
              {club.bookings.find((b) => b.ticket === pending.ticket)?.name} •
              ورود با این بلیت ثبت شود؟
            </p>
          )}
        </ActionDialog>
      )}
      {action === "admit" ? (
        <>
          <p>
            از ۱۵ دقیقه پیش از شروع تا پایان سانس، هر بلیت یک بار قابل استفاده
            است.
          </p>
          <label className="block">
            تصویر QR بلیت
            <input
              className="block my-2 max-w-full"
              type="file"
              accept="image/*"
              capture="environment"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setValue("ticket", "");
                try {
                  setValue("ticket", await readTicket(f), {
                    shouldValidate: true,
                  });
                } catch {
                  setError("ticket", {
                    message: "کد خوانده نشد. تصویر واضح‌تری انتخاب کنید.",
                  });
                }
              }}
            />
          </label>
          <Input
            dir="ltr"
            placeholder="کد بلیت"
            aria-label="کد بلیت"
            {...register("ticket")}
          />
        </>
      ) : (
        <>
          <label className="block">
            موبایل حساب{" "}
            {action === "staff" ? "کارمند دارای نقش بیزینس" : "ورزشکار"}
            <Input dir="ltr" type="tel" {...register("phone")} />
          </label>
          {action === "staff" ? (
            <>
              <SelectController
                control={selectControl}
                name={"level"}
                render={({ field }) => (
                  <KitSelect
                    className={filter + " w-full"}
                    aria-label="سطح دسترسی"
                    value={String(field.value ?? "")}
                    onBlur={field.onBlur}
                    onChange={(e) => field.onChange(e.target.value)}
                  >
                    <option value="reception">پذیرش و رزرو حضوری</option>
                    <option value="manager">مدیر باشگاه</option>
                    <option value="remove">حذف دسترسی</option>
                  </KitSelect>
                )}
              />
              <div className="space-y-2">
                {club.members.map((m) => (
                  <div className="flex justify-between" key={m.id}>
                    {m.name}
                    <b>
                      {club.owner === m.id
                        ? "مالک"
                        : m.reception
                          ? "پذیرش"
                          : "مدیر"}
                    </b>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <SelectController
              control={selectControl}
              name={"slot"}
              render={({ field }) => (
                <KitSelect
                  className={filter + " w-full"}
                  aria-label="سانس آزاد"
                  value={String(field.value ?? "")}
                  onBlur={field.onBlur}
                  onChange={(e) => field.onChange(e.target.value)}
                >
                  <option value="">انتخاب سانس آزاد</option>
                  {club.slots
                    .filter(
                      (s) =>
                        !s.cancelled &&
                        s.booked < s.capacity &&
                        Date.parse(s.starts) > Date.parse(club.asOf),
                    )
                    .reverse()
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {date(s.starts)} •{" "}
                        {(s.capacity - s.booked).toLocaleString("fa-IR")} نفر •{" "}
                        {s.price.toLocaleString("fa-IR")} تومان
                      </option>
                    ))}
                </KitSelect>
              )}
            />
          )}
        </>
      )}
      {Object.values(errors).map((e) => (
        <p key={e.message} role="alert" className="text-red-500">
          {e.message}
        </p>
      ))}
      {change.isError && (
        <p role="alert">
          عملیات انجام نشد. حساب، زمان، ظرفیت و دسترسی را بررسی کنید.
        </p>
      )}
      {change.isSuccess && <p role="status">تغییرات ثبت شد.</p>}
      <Button type="submit" loading={change.isPending} variant="solid">
        {titles[action]}
      </Button>
    </form>
  );
}
