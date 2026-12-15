import Input from "@repo/ui/kit/Input";
import Select from "@repo/ui/kit/Select";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useParentOptions,
  useWrite,
} from "@repo/api/resources/resources.hooks";
import type { Portal, Resource } from "@repo/api/resources/resources.dto";
import { useMedia } from "@repo/api/media/media.hooks";
import Button from "@repo/ui/kit/Button";
import { forResource } from "./ResourceForm.schema";
import { payload } from "./ResourceForm.mappers";
const parents: Record<string, string> = {
  "locations/city": "locations/province",
  "locations/districts": "locations/city",
  "locations/neighborhoods": "locations/districts",
  "locations/service-areas": "locations/city",
  "sports/disciplines": "sports/categories",
  "equipment/items": "equipment/categories",
  "facilities/amenities": "facilities/amenity-categories",
};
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
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forResource(kind)),
    defaultValues: {
      name: row?.name ?? "",
      description: row?.description ?? "",
      iconName: row?.iconName ?? "",
      icon: row?.icon ?? "",
      imageId: row?.imageId ?? "",
      parentId: row?.parentId ?? "",
    },
  });
  return (
    <form
      className="grid gap-5"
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
      <label className="grid gap-2 font-semibold">
        شرح
        <Input {...register("description")} />
      </label>
      <label className="grid gap-2 font-semibold">
        نام آیکون
        <Input {...register("iconName")} />
      </label>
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
        const label = key === "imageId" ? "تصویر" : "گزینه والد";
        return (
          <div className="grid gap-2" key={key}>
            <label htmlFor={key}>{label}</label>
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
