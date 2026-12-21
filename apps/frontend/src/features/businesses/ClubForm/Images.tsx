import Upload from "@repo/ui/kit/Upload";
import { TbPhotoPlus } from "react-icons/tb";
import { useDocuments } from "@repo/api/businesses/businesses.hooks";
import { useController, useFormContext } from "react-hook-form";
import { useMedia } from "@repo/api/media/media.hooks";
import {
  clubImage,
  documentUrl,
} from "@repo/api/businesses/businesses.endpoints";
import { mediaUrl } from "@repo/api/media/media.endpoints";
import type { Detail, Portal } from "@repo/api/businesses/businesses.dto";
import type { Fields } from "./ClubForm.types";
import Avatar from "@repo/ui/kit/Avatar";
export default function Images({
  name,
  label,
  portal,
  club,
  busy,
}: {
  name: "gallery" | "logo" | "cover" | "documents";
  label: string;
  portal: Portal;
  club?: Detail;
  busy: (n: number) => void;
}) {
  const { control } = useFormContext<Fields>();
  const { field } = useController({ control, name });
  const media = useMedia(portal, "");
  const docs = useDocuments(portal);
  const upload = name === "documents" ? docs : media.upload;
  const multi = name === "gallery" || name === "documents";
  const ids = Array.isArray(field.value)
    ? field.value
    : field.value
      ? [field.value]
      : [];
  return (
    <div className="rounded-xl bg-gray-100 dark:bg-gray-800 p-5 space-y-4">
      <h6>{label}</h6>
      <div className="flex gap-4 flex-wrap">
        {ids.map((id) => (
          <button
            type="button"
            key={id}
            disabled={upload.isPending}
            onClick={() =>
              field.onChange(multi ? ids.filter((x) => x !== id) : null)
            }
          >
            <Avatar
              shape="round"
              size={76}
              src={
                name === "documents"
                  ? documentUrl(portal, id)
                  : club &&
                      [
                        club.profile.logo,
                        club.profile.cover,
                        ...club.profile.documents,
                        ...club.profile.gallery,
                      ].includes(id)
                    ? clubImage(portal, club.id, id)
                    : mediaUrl(portal, id, "preview")
              }
            />
            <span className="block text-red-500">حذف</span>
          </button>
        ))}
      </div>
      <Upload
        key={upload.submittedAt}
        draggable
        showList={false}
        multiple={multi}
        accept="image/jpeg,image/png,image/webp"
        disabled={upload.isPending}
        onChange={(files) => {
          if (!files.length) return;
          busy(1);
          upload
            .mutateAsync(files)
            .then((items) =>
              field.onChange(
                multi
                  ? [...new Set([...ids, ...items.map((i) => i.id)])]
                  : items[0]?.id,
              ),
            )
            .catch(() => undefined)
            .finally(() => busy(-1));
        }}
      >
        <div className="py-8 px-3 text-center grid justify-items-center gap-3">
          <TbPhotoPlus size={38} />
          <b>تصویر را اینجا رها کنید</b>
          <span className="text-primary">انتخاب از دستگاه</span>
          <small>JPG · PNG · WEBP</small>
        </div>
      </Upload>
      {upload.isPending && <p>در حال بارگذاری…</p>}
      {upload.isError && <p role="alert">بارگذاری انجام نشد.</p>}
    </div>
  );
}
