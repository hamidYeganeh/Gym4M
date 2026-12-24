import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Media, MediaAction } from "@repo/api/media/media.dto";
import Input from "@repo/ui/kit/Input";
import Button from "@repo/ui/kit/Button";
import Drawer from "@repo/ui/kit/Drawer";

import { schema } from "./MediaForm.schema";
import { payload } from "./MediaForm.mappers";
export default function MediaForm({
  item,
  save,
  pending,
  close,
  error,
}: {
  item: Media;
  save: (v: MediaAction) => void;
  pending: boolean;
  close: () => void;
  error: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { description: item.description ?? "" },
  });
  return (
    <Drawer
      placement="right"
      width="min(540px,100vw)"
      title="ویرایش شرح تصویر"
      isOpen
      onClose={close}
      onRequestClose={close}
    >
      <form
        dir="rtl"
        className="grid gap-5"
        onSubmit={handleSubmit((v) => save(payload(item.id, v)))}
      >
        <label className="grid gap-2 break-all">
          {item.name}
          <Input textArea {...register("description")} />
        </label>
        {(errors.description || error) && (
          <p role="alert">{errors.description?.message ?? "ذخیره انجام نشد"}</p>
        )}
        <div className="flex gap-2 justify-end">
          <Button type="button" onClick={close}>
            انصراف
          </Button>
          <Button variant="solid" type="submit" loading={pending}>
            ذخیره
          </Button>
        </div>
      </form>
    </Drawer>
  );
}
