import { FileUploadCard } from "@/components/ui/file-upload-card";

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
  requirement,
  name,
  label,
  portal,
  club,
  busy,
}: {
  requirement?: string;
  name: "gallery" | "logo" | "cover" | "documents";
  label: string;
  portal: Portal;
  club?: Detail;
  busy: (n: number) => void;
}) {
  const { control, getValues, setValue, watch } = useFormContext<Fields>();
  const { field } = useController({ control, name });
  const media = useMedia(portal, "");
  const docs = useDocuments(portal);
  const upload = name === "documents" ? docs : media.upload;
  const multi = name === "gallery" || name === "documents";
  const assigned = watch("documentFiles");
  const ids = Array.isArray(field.value)
    ? field.value
    : field.value
      ? [field.value]
      : [];
  const displayed =
    name !== "documents"
      ? ids
      : ids.filter((id) =>
          requirement
            ? assigned[requirement] === id
            : !Object.values(assigned).includes(id),
        );
  function update(next: string[]) {
    const files = getValues("documentFiles");
    if (requirement) {
      const updated = { ...files };
      if (next[0]) updated[requirement] = next[0];
      else delete updated[requirement];
      setValue("documentFiles", updated, { shouldDirty: true });
    }
    const previous = getValues("documents").filter(
      (id) => !displayed.includes(id),
    );
    field.onChange([...new Set([...previous, ...next])]);
  }
  return (
    <div className="rounded-xl bg-gray-100 dark:bg-gray-800 p-5 space-y-4">
      <h6>{label}</h6>
      <div className="flex gap-4 flex-wrap">
        {displayed.map((id) => (
          <button
            type="button"
            key={id}
            disabled={upload.isPending}
            onClick={() =>
              name === "documents"
                ? update(displayed.filter((x) => x !== id))
                : field.onChange(multi ? ids.filter((x) => x !== id) : null)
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
      <FileUploadCard
        key={upload.submittedAt}
        multiple={multi && !requirement}
        accept="image/jpeg,image/png,image/webp"
        disabled={upload.isPending}
        onFilesChange={(files) => {
          if (!files.length) return;
          busy(1);
          upload
            .mutateAsync(files)
            .then((items) =>
              name === "documents"
                ? update(
                    requirement
                      ? items.map((i) => i.id)
                      : [...displayed, ...items.map((i) => i.id)],
                  )
                : field.onChange(
                    multi
                      ? [...new Set([...ids, ...items.map((i) => i.id)])]
                      : items[0]?.id,
                  ),
            )
            .catch(() => undefined)
            .finally(() => busy(-1));
        }}
      />
      {upload.isPending && <p>در حال بارگذاری…</p>}
      {upload.isError && <p role="alert">بارگذاری انجام نشد.</p>}
    </div>
  );
}
