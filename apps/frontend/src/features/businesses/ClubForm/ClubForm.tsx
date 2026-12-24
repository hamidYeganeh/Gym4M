"use client";
import Drawer from "@repo/ui/kit/Drawer";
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
} from "@repo/icons";
import { useSession } from "@repo/api/auth/auth.hooks";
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
    resolver: zodResolver(
      portal === "admin"
        ? schema.extend({ owner: schema.shape.owner.uuid() })
        : schema,
    ),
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
  const { dirtyFields } = methods.formState;
  const phones = useFieldArray({ name: "phones", control });
  const session = useSession(portal);
  const owner =
    fields.owner || (portal === "business" ? session.data?.user.id : "");
  const { list } = useClubs(portal);
  const branches = (list.data ?? [])
    .filter(
      (x) => x.owner === owner && x.id !== club?.id && x.status !== "trash",
    )
    .map((x) => ({ value: x.id, label: x.profile.name }));
  const locations = ["province", "city", "district", "neighborhood"] as const;
  const locationKinds = [
    "locations/province",
    "locations/city",
    "locations/districts",
    "locations/neighborhoods",
  ];
  const sections = [
    ["name", "type", "phones", "description"],
    ["owner", "managers"],
    ["province", "city", "address", "branchIds"],
    ["lat", "lng"],
    ["sports", "services"],
    ["facilities", "equipment"],
    ["hours", "holidays"],
    ["cover", "logo", "gallery"],
    ["documents"],
  ];
  const invalid = (i: number) => sections[i]?.some((k) => k in errors);
  const changed = (i: number) => sections[i]?.some((k) => k in dirtyFields);
  const home = base(portal);
  function input(
    key:
      | "name"
      | "type"
      | "description"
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
        {kind ? (
          <Controller
            name={key}
            control={control}
            render={({ field }) => {
              const index = locationKinds.indexOf(kind);
              let parent: Option | undefined;
              for (let i = 0; i < index; i++) {
                const parentId = parent?.id;
                parent = options.find(
                  (o) =>
                    o.kind === locationKinds[i] &&
                    o.name === fields[locations[i]!] &&
                    (!i || o.parent === parentId),
                );
              }
              const choices = options
                .filter(
                  (o) =>
                    o.kind === kind && (index <= 0 || o.parent === parent?.id),
                )
                .map((o) => ({ label: o.name, value: o.id }));
              return (
                <Select
                  instanceId={key}
                  isSearchable
                  isClearable
                  isDisabled={index > 0 && !parent}
                  placeholder={title}
                  options={choices}
                  value={
                    choices.find((o) => o.label === field.value) ??
                    (field.value
                      ? { label: field.value, value: field.value }
                      : null)
                  }
                  onChange={(v) => {
                    field.onChange(v?.label ?? "");
                    if (index >= 0)
                      for (const child of locations.slice(index + 1))
                        setValue(child, "", { shouldDirty: true });
                  }}
                />
              );
            }}
          />
        ) : (
          <Input
            {...register(key)}
            textArea={key === "description"}
            placeholder={title}
          />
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
  function closeEditor() {
    if (!change.isPending) router.push(home);
  }
  return (
    <Drawer
      isOpen
      placement="right"
      width="min(1180px,100vw)"
      title={club ? "ویرایش باشگاه" : "ایجاد باشگاه"}
      onClose={closeEditor}
      onRequestClose={closeEditor}
    >
      <FormProvider {...methods}>
        <form
          className="space-y-5"
          onSubmit={handleSubmit((v) =>
            change.mutate(payload(v, portal, club), {
              onSuccess: (r) => router.push(home + "/" + r.id),
            }),
          )}
        >
          <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-5 items-start">
            <Card className="min-w-0 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-12rem)] lg:overflow-y-auto">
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
                      <b>
                        {s}{" "}
                        {invalid(i)
                          ? " • خطا"
                          : changed(i)
                            ? " • ویرایش شده"
                            : ""}
                      </b>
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
                        <div>
                          <p className="mb-2">نوع مجموعه</p>
                          <Controller
                            control={control}
                            name="type"
                            render={({ field }) => {
                              const choices = options
                                .filter((o) => o.kind === "facilities/types")
                                .map((o) => ({ label: o.name, value: o.id }));
                              return (
                                <Select<{ label: string; value: string }, true>
                                  isMulti
                                  instanceId="facility-types"
                                  options={choices}
                                  value={field.value
                                    .split("، ")
                                    .filter(Boolean)
                                    .map(
                                      (label) =>
                                        choices.find(
                                          (o) => o.label === label,
                                        ) ?? { label, value: label },
                                    )}
                                  onChange={(items) =>
                                    field.onChange(
                                      items.map((x) => x.label).join("، "),
                                    )
                                  }
                                  placeholder="انتخاب نوع مجموعه"
                                />
                              );
                            }}
                          />
                        </div>
                        <fieldset className="space-y-2">
                          <legend>تلفن تماس</legend>
                          {phones.fields.map((item, i) => (
                            <div key={item.id}>
                              <div className="flex items-center gap-2">
                                <Input
                                  type="tel"
                                  dir="ltr"
                                  aria-label={"تلفن تماس " + (i + 1)}
                                  {...register(`phones.${i}.number`)}
                                />
                                {phones.fields.length > 1 && (
                                  <Button
                                    type="button"
                                    onClick={() => phones.remove(i)}
                                  >
                                    حذف
                                  </Button>
                                )}
                              </div>
                              <small className="text-red-500">
                                {errors.phones?.[i]?.number?.message}
                              </small>
                            </div>
                          ))}
                          <Button
                            type="button"
                            size="sm"
                            disabled={phones.fields.length >= 10}
                            onClick={() => phones.append({ number: "" })}
                          >
                            افزودن شماره
                          </Button>
                        </fieldset>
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
                    <Controller
                      name="branchIds"
                      control={control}
                      render={({ field }) => (
                        <Select<{ label: string; value: string }, true>
                          instanceId="branches"
                          isMulti
                          isSearchable
                          isLoading={list.isPending}
                          isDisabled={!owner}
                          placeholder={
                            owner
                              ? "جستجوی باشگاه‌های مالک"
                              : "ابتدا مالک را انتخاب کنید"
                          }
                          options={branches}
                          value={branches.filter((o) =>
                            field.value.includes(o.value),
                          )}
                          onChange={(v) =>
                            field.onChange(v.map((o) => o.value))
                          }
                        />
                      )}
                    />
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
                {step === 8 &&
                  options
                    .filter((o) => o.kind === "admissions/business-documents")
                    .map((o) => (
                      <Images
                        key={o.id}
                        name="documents"
                        requirement={o.id}
                        portal={portal}
                        club={club}
                        label={o.name + " *"}
                        busy={busy}
                      />
                    ))}
                {step === 8 && (
                  <Images
                    name="documents"
                    portal={portal}
                    club={club}
                    label="سایر مدارک و مجوزها"
                    busy={busy}
                  />
                )}
                {step === 9 && (
                  <>
                    <h4>{fields.name}</h4>
                    <p>
                      {[
                        fields.type,
                        fields.phones?.map((p) => p.number).join("، "),
                        fields.district,
                        fields.neighborhood,
                        fields.province,
                        fields.city,
                        fields.address,
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                    <p>{fields.description}</p>
                    {options
                      .filter((o) => o.kind === "admissions/business-documents")
                      .map((o) => (
                        <p key={o.id}>
                          {o.name} •{" "}
                          {fields.documentFiles?.[o.id]
                            ? "بارگذاری شده"
                            : "در انتظار بارگذاری"}
                        </p>
                      ))}
                    <dl className="grid gap-3 sm:grid-cols-2">
                      {[
                        ["مالک", owner],
                        ["مدیران", fields.managers?.join("، ")],
                        [
                          "شعب",
                          branches
                            .filter((x) => fields.branchIds?.includes(x.value))
                            .map((x) => x.label)
                            .join("، "),
                        ],
                        [
                          "مختصات",
                          [fields.lat, fields.lng]
                            .filter((x) => x != null)
                            .join(", "),
                        ],
                        ["تعطیلات", fields.holidays],
                        ["مدارک", fields.documents?.length],
                        ["گالری", fields.gallery?.length],
                        ["لوگو", fields.logo ? "انتخاب شده" : "—"],
                        ["کاور", fields.cover ? "انتخاب شده" : "—"],
                        ...(fields.hours ?? []).map((h, i) => [
                          days[i],
                          h.closed ? "تعطیل" : h.open + " تا " + h.close,
                        ]),
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="rounded-xl bg-gray-400/10 p-4 break-words"
                        >
                          <dt className="text-xs mb-2">{label}</dt>
                          <dd>{value || "—"}</dd>
                        </div>
                      ))}
                    </dl>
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
                ذخیره انجام نشد. نام، مالک، اطلاعات شعب، موقعیت و ساعت‌ها را
                بررسی کنید. در صورت تغییر هم‌زمان صفحه را تازه کنید.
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
    </Drawer>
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
