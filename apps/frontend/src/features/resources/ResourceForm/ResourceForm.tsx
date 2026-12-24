import ClubMap from "@/features/businesses/ClubMap";
import IconPicker from "./IconPicker";
import Input from "@repo/ui/kit/Input";
import Select from "@repo/ui/kit/Select";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useParentOptions,
  useWrite,
} from "@repo/api/resources/resources.hooks";
import type { Portal, Resource } from "@repo/api/resources/resources.dto";
import { FileUploadCard } from "@/components/ui/file-upload-card";
import { useMedia } from "@repo/api/media/media.hooks";
import Button from "@repo/ui/kit/Button";
import { forResource } from "./ResourceForm.schema";
import { payload } from "./ResourceForm.mappers";
import { resourceParents as parents } from "@repo/api/resources/resources.dto";
export function ResourceForm({
  portal,
  user,
  kind,
  row,
  close,
}: {
  portal: Portal;
  user: string;
  kind: string;
  row?: Resource;
  close: () => void;
}) {
  const media = useMedia(portal, user);
  const parent = useParentOptions(portal, user, parents[kind] ?? "");
  const write = useWrite(portal, kind);
  const {
    control,
    setValue,
    watch,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forResource(kind)),
    defaultValues: {
      ...(kind.startsWith("locations/")
        ? {
            latitude: String(row?.latitude ?? ""),
            longitude: String(row?.longitude ?? ""),
          }
        : {}),
      name: row?.name ?? "",
      description: row?.description ?? "",
      iconName: row?.iconName ?? "",
      icon: row?.icon ?? "",
      imageId: row?.imageId ?? "",
      parentId: row?.parentId ?? "",
    },
  });
  const [latitude, longitude] = watch(["latitude", "longitude"]);
  const validPoint =
    latitude &&
    longitude &&
    Math.abs(Number(latitude)) <= 90 &&
    Math.abs(Number(longitude)) <= 180;
  return (
    <form
      className="grid grid-cols-1 min-w-0 gap-5"
      onSubmit={handleSubmit((v) =>
        write.mutate(
          {
            id: row?.id,
            action: row ? "update" : "create",
            body: payload(v, row?.version),
          },
          { onSuccess: close },
        ),
      )}
    >
      <label className="grid gap-2 font-semibold">
        نام
        <Input {...register("name")} />
        {errors.name?.message}
      </label>
      {kind.startsWith("locations/") && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <label>
              عرض جغرافیایی
              <Input
                type="number"
                step="any"
                dir="ltr"
                {...register("latitude")}
              />
            </label>
            <label>
              طول جغرافیایی
              <Input
                type="number"
                step="any"
                dir="ltr"
                {...register("longitude")}
              />
            </label>
          </div>
          {errors.latitude?.message}
          <div className="min-w-0">
            <p className="text-sm mb-2">
              برای تعیین مختصات روی نقشه کلیک کنید یا نشانگر را جابه‌جا کنید.
            </p>
            <ClubMap
              point={
                validPoint ? [Number(longitude), Number(latitude)] : undefined
              }
              pick={(lng, lat) => {
                setValue("latitude", lat.toFixed(6), { shouldDirty: true });
                setValue("longitude", lng.toFixed(6), {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
            />
          </div>
        </>
      )}{" "}
      <label className="grid gap-2 font-semibold">
        شرح
        <Input {...register("description")} />
      </label>
      <Controller
        name="iconName"
        control={control}
        render={({ field }) => (
          <IconPicker value={field.value} onChange={field.onChange} />
        )}
      />
      <label className="grid gap-2 font-semibold">
        کد SVG با مسیر ساده
        <Input dir="ltr" {...register("icon")} />
      </label>
      {(["imageId", "parentId"] as const).map((key) => {
        if (key === "parentId" && !parents[kind]) return null;
        const choices =
          (key === "parentId" ? parent.data : media.list.data)?.map((item) => ({
            label: item.name,
            value: item.id,
          })) ?? [];
        if (
          key === "parentId" &&
          row?.parentId &&
          !choices.some((x) => x.value === row.parentId)
        )
          choices.push({ value: row.parentId, label: "والد فعلی (غیرفعال)" });
        const label = key === "imageId" ? "تصویر" : "گزینه والد";
        return (
          <div className="grid grid-cols-1 min-w-0 gap-2" key={key}>
            <label htmlFor={key}>{label}</label>
            {key === "imageId" && (
              <>
                <FileUploadCard
                  className="!border-0 !p-0 !w-full !max-w-none [&>div:first-child]:hidden [&>button]:!border-0 [&>button]:bg-gray-400/10"
                  key={media.upload.submittedAt}
                  disabled={media.upload.isPending}
                  accept="image/png,image/jpeg,image/webp"
                  onFilesChange={(files) => {
                    if (files[0])
                      media.upload.mutate([files[0]], {
                        onSuccess: ([item]) => {
                          if (item)
                            setValue("imageId", item.id, { shouldDirty: true });
                        },
                      });
                  }}
                />
                {media.upload.isError && (
                  <small role="alert">بارگذاری ناموفق بود</small>
                )}
              </>
            )}
            <Controller
              control={control}
              name={key}
              render={({ field }) => (
                <Select<{ label: string; value: string }, false>
                  inputId={key}
                  isClearable
                  placeholder="جست‌وجو و انتخاب"
                  noOptionsMessage={() => "گزینه‌ای پیدا نشد"}
                  options={choices}
                  value={choices.find((x) => x.value === field.value) ?? null}
                  onChange={(v) => field.onChange(v?.value ?? "")}
                  onBlur={field.onBlur}
                />
              )}
            />
            {errors[key] && (
              <small role="alert" className="text-red-500">
                {errors[key]?.message}
              </small>
            )}
          </div>
        );
      })}
      {write.isError && (
        <p role="alert">نام، وابستگی یا ساختار SVG را بررسی کنید.</p>
      )}
      <div className="flex gap-3">
        <Button variant="solid" type="submit" loading={write.isPending}>
          ذخیره
        </Button>
        <Button type="button" onClick={close}>
          انصراف
        </Button>
      </div>
    </form>
  );
}
