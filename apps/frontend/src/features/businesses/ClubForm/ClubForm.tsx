"use client";
import {
  TbBuildingStore,
  TbUsers,
  TbMapPin,
  TbMap,
  TbBarbell,
  TbTools,
  TbClock,
  TbPhoto,
  TbFile,
  TbChecklist,
} from "react-icons/tb";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useForm,
  FormProvider,
  useFieldArray,
  Controller,
  useWatch,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useClubs } from "@repo/api/businesses/businesses.hooks";
import type {
  Detail,
  Portal,
  Option,
} from "@repo/api/businesses/businesses.dto";
import Card from "@repo/ui/kit/Card";
import Button from "@repo/ui/kit/Button";
import Input from "@repo/ui/kit/Input";
import Select from "@repo/ui/kit/Select";
import { base, days, groups } from "../labels";
import ClubMap from "../ClubMap";
import People from "./People";
import Images from "./Images";
import { schema } from "./ClubForm.schema";
import { defaults, payload } from "./ClubForm.mappers";
import type { Fields } from "./ClubForm.types";
const steps = [
  "مشخصات مجموعه",
  "مالک و مدیران",
  "نشانی و شعب",
  "موقعیت روی نقشه",
  "رشته‌ها و خدمات",
  "امکانات و تجهیزات",
  "ساعات کاری",
  "تصاویر",
  "مدارک",
  "بازبینی",
];
const hints = [
  "نام، نوع و اطلاعات تماس",
  "تعیین مسئول مجموعه",
  "شهر و نشانی دقیق",
  "انتخاب نقطه روی نقشه",
  "فعالیت‌های باشگاه",
  "فضا و تجهیزات ورزشی",
  "برنامه هفتگی و تعطیلات",
  "لوگو، کاور و گالری",
  "بارگذاری مجوزها",
  "تأیید اطلاعات ثبت‌شده",
];
const icons = [
  TbBuildingStore,
  TbUsers,
  TbMapPin,
  TbMap,
  TbBarbell,
  TbTools,
  TbClock,
  TbPhoto,
  TbFile,
  TbChecklist,
];
function Editor({
  portal,
  club,
  options,
}: {
  portal: Portal;
  club?: Detail;
  options: Option[];
}) {
  const router = useRouter();
  const { change } = useClubs(portal, club?.id, true);
  const [step, go] = useState(0);
  const [uploads, count] = useState(0);
  const busy = (n: number) => count((v) => v + n);
  const methods = useForm<Fields>({
    resolver: zodResolver(schema),
    defaultValues: defaults(club),
  });
  const {
    control,
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = methods;
  const fields = useWatch({ control });
  const branches = useFieldArray({ name: "branches", control });
  const home = base(portal);
  function input(
    key:
      | "name"
      | "type"
      | "description"
      | "phone"
      | "province"
      | "city"
      | "district"
      | "neighborhood"
      | "address"
      | "holidays",
    title: string,
    kind?: string,
  ) {
    return (
      <label className="block">
        <span className="block mb-2">{title}</span>
        <Input
          {...register(key)}
          textArea={key === "description"}
          list={kind}
          placeholder={title}
        />
        {kind && (
          <datalist id={kind}>
            {options
              .filter((o) => o.kind === kind)
              .map((o) => (
                <option key={o.id} value={o.name} />
              ))}
          </datalist>
        )}
        {errors[key] && (
          <span className="text-red-500">{errors[key]?.message}</span>
        )}
      </label>
    );
  }
  function choices(key: keyof typeof groups) {
    const [label, kind] = groups[key];
    const items = options
      .filter((o) => o.kind === kind)
      .map((o) => ({ label: o.name, value: o.id }));
    return (
      <div key={key}>
        <p className="mb-2">{label}</p>
        <Controller
          name={key}
          control={control}
          render={({ field }) => (
            <Select<{ label: string; value: string }, true>
              instanceId={key}
              isMulti
              placeholder={"انتخاب " + label}
              options={items}
              value={field.value.map(
                (id) =>
                  items.find((i) => i.value === id) ?? {
                    label: "مورد غیرفعال",
                    value: id,
                  },
              )}
              onChange={(v) => field.onChange(v.map((i) => i.value))}
            />
          )}
        />
        {!items.length && (
          <Link
            href={"/" + portal + "/resources/" + kind}
            className="text-blue-500"
          >
            افزودن به اطلاعات پایه
          </Link>
        )}
      </div>
    );
  }
  return (
    <FormProvider {...methods}>
      <form
        className="space-y-5"
        onSubmit={handleSubmit((v) =>
          change.mutate(payload(v, portal, club), {
            onSuccess: (r) => router.push(home + "/" + r.id),
          }),
        )}
      >
        <h3>{club ? "ویرایش باشگاه" : "ایجاد باشگاه"}</h3>
        <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-5 items-start">
          <Card className="min-w-0">
            <div className="flex lg:flex-col gap-1 overflow-x-auto">
              {steps.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={!!uploads}
                  aria-pressed={step === i}
                  onClick={() => go(i)}
                  className="flex shrink-0 items-center gap-3 text-start rounded-xl p-3 aria-pressed:bg-primary/15 aria-pressed:heading-text cursor-pointer"
                >
                  <span className="rounded-full size-9 grid place-items-center bg-gray-400/15 shrink-0">
                    {(() => {
                      const Icon = icons[i];
                      return <Icon size={20} />;
                    })()}
                  </span>
                  <span>
                    <b>{s}</b>
                    <small className="hidden lg:block mt-1">{hints[i]}</small>
                  </span>
                </button>
              ))}
            </div>
          </Card>
          <Card className="min-w-0">
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h5>{steps[step]}</h5>
                  <small>
                    مرحله {(step + 1).toLocaleString("fa-IR")} از ۱۰
                  </small>
                </div>
                <div className="h-1 bg-gray-400/10 rounded-full">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: 10 * (step + 1) + "%" }}
                  />
                </div>
              </div>
              {step === 0 && (
                <>
                  <div className="grid xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-6">
                    <div className="space-y-5">
                      {input("name", "نام باشگاه *")}
                      {input("type", "نوع مجموعه", "facilities/types")}
                      {input("phone", "تلفن تماس")}
                      {input("description", "معرفی باشگاه")}
                    </div>
                    <div>
                      <h6 className="mb-3">تصویر اصلی باشگاه</h6>
                      <Images
                        portal={portal}
                        club={club}
                        name="cover"
                        label="تصویر کاور"
                        busy={busy}
                      />
                    </div>
                  </div>
                </>
              )}
              {step === 1 &&
                (portal === "admin" ? (
                  <People club={club} />
                ) : (
                  <p>
                    {club
                      ? club.members.map((m) => m.name).join("، ")
                      : "حساب شما به عنوان مالک ثبت می‌شود."}{" "}
                    تغییر مدیران از طریق پنل مدیریت انجام می‌شود.
                  </p>
                ))}
              {step === 2 && (
                <>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {input("province", "استان", "locations/province")}
                    {input("city", "شهر", "locations/city")}
                    {input("district", "منطقه", "locations/districts")}
                    {input("neighborhood", "محله", "locations/neighborhoods")}
                  </div>
                  {input("address", "نشانی کامل")}
                  <h6>شعب</h6>
                  {branches.fields.map((f, i) => (
                    <div
                      className="flex flex-wrap sm:flex-nowrap gap-2"
                      key={f.id}
                    >
                      <Input
                        placeholder="نام شعبه"
                        {...register(`branches.${i}.name`)}
                      />
                      <Input
                        placeholder="نشانی شعبه"
                        {...register(`branches.${i}.address`)}
                      />
                      <Button type="button" onClick={() => branches.remove(i)}>
                        حذف
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    onClick={() => branches.append({ name: "", address: "" })}
                  >
                    افزودن شعبه
                  </Button>
                </>
              )}
              {step === 3 && (
                <>
                  <p>روی نقشه کلیک کنید یا نشانگر را جابه‌جا کنید.</p>
                  <ClubMap
                    point={
                      fields.lng != null && fields.lat != null
                        ? [fields.lng, fields.lat]
                        : undefined
                    }
                    pick={(x, y) => {
                      setValue("lng", +x.toFixed(6));
                      setValue("lat", +y.toFixed(6));
                    }}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    {(["lat", "lng"] as const).map((k) => (
                      <label key={k}>
                        {k === "lat" ? "عرض جغرافیایی" : "طول جغرافیایی"}
                        <Controller
                          name={k}
                          control={control}
                          render={({ field }) => (
                            <Input
                              type="number"
                              step="any"
                              value={field.value ?? ""}
                              onChange={(e) =>
                                field.onChange(
                                  e.target.value === ""
                                    ? null
                                    : Number(e.target.value),
                                )
                              }
                            />
                          )}
                        />
                      </label>
                    ))}
                  </div>
                </>
              )}
              {step === 4 && (
                <>
                  {choices("sports")}
                  {choices("services")}
                </>
              )}
              {step === 5 && (
                <>
                  {choices("facilities")}
                  {choices("equipment")}
                </>
              )}
              {step === 6 && (
                <>
                  {days.map((d, i) => (
                    <div
                      key={d}
                      className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-center"
                    >
                      <strong>{d}</strong>
                      <label>
                        <input
                          type="checkbox"
                          {...register(`hours.${i}.closed`)}
                        />{" "}
                        تعطیل
                      </label>
                      <Input
                        type="time"
                        aria-label={"شروع " + d}
                        {...register(`hours.${i}.open`)}
                      />
                      <Input
                        type="time"
                        aria-label={"پایان " + d}
                        {...register(`hours.${i}.close`)}
                      />
                    </div>
                  ))}
                  {input(
                    "holidays",
                    "تعطیلات (تاریخ میلادی مانند 2027-01-01 با ویرگول)",
                  )}
                </>
              )}
              {step === 7 &&
                (["logo", "cover", "gallery"] as const).map((name, i) => (
                  <Images
                    key={name}
                    portal={portal}
                    club={club}
                    name={name}
                    label={["لوگو", "تصویر کاور", "گالری"][i]!}
                    busy={busy}
                  />
                ))}
              {step === 8 && (
                <Images
                  name="documents"
                  portal={portal}
                  club={club}
                  label="تصاویر مدارک و مجوزها"
                  busy={busy}
                />
              )}
              {step === 9 && (
                <>
                  <h4>{fields.name}</h4>
                  <p>
                    {[
                      fields.type,
                      fields.phone,
                      fields.province,
                      fields.city,
                      fields.address,
                    ]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>
                  <p>{fields.description}</p>
                  <p>
                    {options
                      .filter((o) =>
                        [
                          fields.sports,
                          fields.facilities,
                          fields.services,
                          fields.equipment,
                        ].some((ids) => ids?.includes(o.id)),
                      )
                      .map((o) => o.name)
                      .join("، ")}
                  </p>
                  <p>
                    پس از ذخیره، درخواست بررسی را از صفحه جزئیات ارسال کنید.
                  </p>
                </>
              )}
            </div>
          </Card>
        </div>
        <footer className="sticky bottom-0 z-10 rounded-xl bg-white dark:bg-gray-900 border p-4 flex items-center flex-wrap gap-3">
          {club?.status === "active" && (
            <p className="w-full text-amber-600">
              با ذخیره تغییرات، انتشار باشگاه تا تأیید دوباره متوقف می‌شود.
            </p>
          )}
          {(Object.keys(errors).length > 0 || change.isError) && (
            <p className="w-full text-red-500" role="alert">
              ذخیره انجام نشد. نام، مالک، اطلاعات شعب، موقعیت و ساعت‌ها را بررسی
              کنید. در صورت تغییر هم‌زمان صفحه را تازه کنید.
            </p>
          )}
          <Link href={home} className="me-auto">
            انصراف
          </Link>
          {step > 0 && (
            <Button
              type="button"
              disabled={!!uploads}
              onClick={() => go(step - 1)}
            >
              قبلی
            </Button>
          )}
          <Button
            type="submit"
            disabled={!!uploads || (portal === "admin" && !fields.owner)}
            loading={change.isPending}
          >
            ذخیره پیش‌نویس
          </Button>
          {step < 9 && (
            <Button
              type="button"
              variant="solid"
              disabled={!!uploads}
              onClick={() => go(step + 1)}
            >
              مرحله بعد
            </Button>
          )}
        </footer>
      </form>
    </FormProvider>
  );
}
export default function ClubForm({
  portal,
  id,
}: {
  portal: Portal;
  id?: string;
}) {
  const { detail, resources, writable } = useClubs(portal, id, true);
  if (!writable) return <Link href={base(portal)}>بازگشت به باشگاه‌ها</Link>;
  if (detail.isError || resources.isError)
    return <p role="alert">دریافت اطلاعات انجام نشد.</p>;
  if ((id && !detail.data) || !resources.data)
    return <p>در حال دریافت اطلاعات…</p>;
  return (
    <Editor
      key={id}
      portal={portal}
      club={detail.data}
      options={resources.data}
    />
  );
}
