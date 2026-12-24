"use client";
import Drawer from "@repo/ui/kit/Drawer";
import ClubMap from "@/features/businesses/ClubMap";
import { FileUploadCard } from "@/components/ui/file-upload-card";
import { useSession } from "@repo/api/auth/auth.hooks";
import { useParentOptions } from "@repo/api/resources/resources.hooks";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Creatable from "react-select/creatable";
import Card from "@repo/ui/kit/Card";
import Button from "@repo/ui/kit/Button";
import Input from "@repo/ui/kit/Input";
import Select from "@repo/ui/kit/Select";
import Avatar from "@repo/ui/kit/Avatar";
import { TbPhoto, TbTrash } from "@repo/icons";
import { useMedia } from "@repo/api/media/media.hooks";
import { mediaUrl } from "@repo/api/media/media.endpoints";
import {
  usePermissions,
  useSaveUser,
  useUserDetails,
} from "@repo/api/users/users.hooks";
import type { UserDetails } from "@repo/api/users/users.dto";
import { ApiError } from "@repo/api/http";
import { defaults, payload } from "./UserForm.mappers";
import { schema } from "./UserForm.schema";
import type { Fields } from "./UserForm.types";
const option = (value: string) => ({ value, label: value });
function Editor({ user }: { user?: UserDetails }) {
  const router = useRouter();
  const save = useSaveUser();
  const { upload } = useMedia("admin", "");

  const {
    register,
    setValue,
    watch,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Fields>({
    defaultValues: defaults(user),
    resolver: zodResolver(schema),
  });
  const actor = useSession("admin").data?.user.id ?? "";
  const cities = useParentOptions("admin", actor, "locations/city");
  const provinces = useParentOptions("admin", actor, "locations/province");
  const latitude = watch("latitude"),
    longitude = watch("longitude");
  const cityId = watch("cityId");
  const city = cities.data?.find((x) => x.id === cityId);
  const options = (cities.data ?? []).map((x) => ({
    value: x.id,
    label: [x.name, provinces.data?.find((p) => p.id === x.parentId)?.name]
      .filter(Boolean)
      .join(" · "),
  }));
  const back = "/admin/users" + (user ? "/" + user.id : "");
  function field(
    name: Exclude<keyof Fields, "tags" | "avatarId">,
    title: string,
    wide = false,
  ) {
    const phone = name === "phoneNumber";
    return (
      <label className={wide ? "sm:col-span-2" : ""}>
        <span className="block font-semibold mb-2">{title}</span>
        <Input
          {...register(name)}
          readOnly={phone && !!user}
          dir={
            phone || name === "email" || name === "postalCode" ? "ltr" : "rtl"
          }
          type={phone ? "tel" : "text"}
          placeholder={phone ? "09123456789" : title}
          invalid={!!errors[name]}
        />
        {errors[name] && (
          <small role="alert" className="text-red-500">
            {errors[name]?.message}
          </small>
        )}
        {phone && user && (
          <small>
            تغییر موبایل از طریق تأیید شماره در حساب کاربر انجام می‌شود.
          </small>
        )}
      </label>
    );
  }
  function close() {
    if (!save.isPending && !upload.isPending) router.push(back);
  }
  return (
    <Drawer
      isOpen
      placement="right"
      width="min(1100px,100vw)"
      title={user ? "ویرایش کاربر" : "ایجاد کاربر"}
      onClose={close}
      onRequestClose={close}
    >
      <form
        className="space-y-5"
        noValidate
        onSubmit={handleSubmit((values) =>
          save.mutate(
            { id: user?.id, body: payload(values) },
            { onSuccess: ({ id }) => router.push("/admin/users/" + id) },
          ),
        )}
      >
        <nav className="flex gap-2 flex-wrap border-b pb-3">
          {["اطلاعات کاربر", "نشانی", "تصویر", "برچسب‌ها"].map((title, i) => (
            <a
              key={title}
              className="rounded-xl px-4 py-2 hover:bg-primary/10 focus:bg-primary/10"
              href={"#profile-" + i}
            >
              {title}
            </a>
          ))}
        </nav>
        <div className="grid gap-5 lg:grid-cols-[2fr_1fr] items-start">
          <div className="space-y-5">
            <Card>
              <h5 className="scroll-mt-24 mb-6 border-b pb-4" id="profile-0">
                اطلاعات کاربر
              </h5>
              <div className="grid sm:grid-cols-2 gap-6 mb-5">
                {field("firstname", "نام")}
                {field("lastname", "نام خانوادگی")}
                {field("email", "ایمیل", true)}
                {field("phoneNumber", "شماره موبایل", true)}
              </div>
            </Card>
            <Card>
              <h5 className="scroll-mt-24 mb-6 border-b pb-4" id="profile-1">
                اطلاعات نشانی
              </h5>
              <div className="grid sm:grid-cols-2 gap-6 mb-5">
                {field("country", "کشور", true)}
                {field("address", "نشانی", true)}
                <div>
                  <label
                    htmlFor="resource-city"
                    className="block font-semibold mb-2"
                  >
                    شهر
                  </label>
                  <Controller
                    control={control}
                    name="cityId"
                    render={({ field: f }) => (
                      <Select<{ label: string; value: string }, false>
                        inputId="resource-city"
                        isRtl
                        isClearable
                        isLoading={cities.isPending}
                        options={options}
                        value={options.find((o) => o.value === f.value) ?? null}
                        placeholder={user?.city || "انتخاب شهر"}
                        onChange={(o) => {
                          f.onChange(o?.value ?? null);
                          const selected = cities.data?.find(
                            (x) => x.id === o?.value,
                          );
                          setValue("latitude", selected?.latitude ?? null);
                          setValue("longitude", selected?.longitude ?? null);
                          setValue(
                            "city",
                            cities.data?.find((x) => x.id === o?.value)?.name ??
                              "",
                          );
                        }}
                      />
                    )}
                  />
                  {cities.isError && (
                    <small role="alert">دریافت شهرها ممکن نشد</small>
                  )}
                </div>
                {field("postalCode", "کد پستی")}
                <label>
                  عرض جغرافیایی
                  <Input
                    readOnly
                    dir="ltr"
                    value={latitude ?? ""}
                    placeholder="ثبت نشده"
                  />
                </label>
                <label>
                  طول جغرافیایی
                  <Input
                    readOnly
                    dir="ltr"
                    value={longitude ?? ""}
                    placeholder="ثبت نشده"
                  />
                </label>
                <div className="col-span-full min-w-0">
                  <ClubMap
                    point={
                      latitude != null && longitude != null
                        ? [longitude, latitude]
                        : undefined
                    }
                    pick={(lng, lat) => {
                      setValue("latitude", lat, { shouldDirty: true });
                      setValue("longitude", lng, { shouldDirty: true });
                    }}
                  />
                </div>
                {city && (
                  <Link
                    className="text-primary"
                    href={"/admin/resources/locations/city/" + city.id}
                  >
                    مشاهده منبع شهر
                  </Link>
                )}
              </div>
            </Card>
          </div>
          <div className="space-y-5">
            <Card>
              <h5 className="scroll-mt-24 mb-6 border-b pb-4" id="profile-2">
                تصویر کاربر
              </h5>
              <Controller
                control={control}
                name="avatarId"
                render={({ field }) => (
                  <div className="min-w-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 flex flex-col items-center gap-5 py-6">
                    {field.value ? (
                      <Avatar
                        size={96}
                        shape="circle"
                        src={mediaUrl("admin", field.value, "preview")}
                      />
                    ) : (
                      <TbPhoto size={72} strokeWidth={1.3} />
                    )}
                    <FileUploadCard
                      className="border-0 p-0 [&>div:first-child]:hidden [&>button]:py-4"
                      disabled={upload.isPending || save.isPending}
                      accept="image/jpeg,image/png,image/webp"
                      onFilesChange={(files) => {
                        const image = files[0];

                        if (image)
                          upload.mutate([image], {
                            onSuccess: (items) =>
                              field.onChange(items[0]?.id ?? null),
                          });
                      }}
                    />

                    {field.value && (
                      <button
                        type="button"
                        disabled={upload.isPending}
                        onClick={() => field.onChange(null)}
                      >
                        حذف تصویر
                      </button>
                    )}
                    {upload.isError && (
                      <p role="alert">بارگذاری تصویر انجام نشد.</p>
                    )}
                  </div>
                )}
              />
            </Card>
            <Card>
              <h5 className="scroll-mt-24 mb-6 border-b pb-4" id="profile-3">
                برچسب‌های کاربر
              </h5>
              <Controller
                control={control}
                name="tags"
                render={({ field }) => (
                  <Select<{ value: string; label: string }, true>
                    instanceId="user-tags"
                    aria-label="برچسب‌ها"
                    isMulti
                    componentAs={Creatable}
                    options={["ویژه", "جدید", "وفادار"].map(option)}
                    value={field.value.map(option)}
                    onChange={(items) =>
                      field.onChange(items.map((i) => i.value))
                    }
                    placeholder="افزودن برچسب…"
                    formatCreateLabel={(s) => "افزودن " + s}
                  />
                )}
              />
              {errors.tags && (
                <p role="alert">حداکثر ۱۲ برچسب با طول ۳۲ نویسه مجاز است.</p>
              )}
            </Card>
          </div>
        </div>
        <footer className="sticky bottom-0 z-10 bg-white dark:bg-gray-900 border-t p-4 flex gap-4 flex-wrap justify-end items-center">
          {save.error && (
            <p role="alert" className="text-red-500 me-auto">
              {save.error instanceof ApiError && save.error.status === 409
                ? "شماره موبایل تکراری است یا تغییر کرده است."
                : "ذخیره انجام نشد. اطلاعات و دسترسی خود را بررسی کنید."}
            </p>
          )}
          <Link
            className="flex gap-2 items-center text-red-500 rounded-xl border px-5 h-12"
            href={back}
          >
            انصراف
          </Link>
          <Button
            variant="solid"
            type="submit"
            disabled={upload.isPending}
            loading={save.isPending}
          >
            {user ? "ذخیره تغییرات" : "ایجاد کاربر"}
          </Button>
        </footer>
      </form>
    </Drawer>
  );
}
export default function UserForm({ userId }: { userId?: string }) {
  const query = useUserDetails(userId ?? "");
  const can = usePermissions();
  if (!can(userId ? "users.edit" : "users.create") || query.data?.deleted)
    return <Link href="/admin/users">بازگشت به فهرست کاربران</Link>;
  if (userId && !query.data)
    return query.isError ? (
      <p role="alert">
        دریافت کاربر انجام نشد. <Link href="/admin/users">بازگشت</Link>
      </p>
    ) : (
      <p>در حال دریافت اطلاعات…</p>
    );
  return <Editor key={userId} user={query.data} />;
}
