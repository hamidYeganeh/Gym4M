"use client";
import Records from "@/components/shared/Records";
import Image from "next/image";
import { useState } from "react";
import { FileUploadCard } from "@/components/ui/file-upload-card";
import Segment from "@repo/ui/kit/Segment";
import {
  ListTools,
  useRouteValue,
  usePagedList,
} from "@/features/portal/ListTools";
import Input from "@repo/ui/kit/Input";
import {
  TbLayoutGrid,
  TbList,
  TbCloudUpload,
  TbPhoto,
  TbSearch,
} from "@repo/icons";
import MediaForm from "./MediaForm/MediaForm";
import type { Media as MediaItem } from "@repo/api/media/media.dto";
import Link from "next/link";
import { useSession } from "@repo/api/auth/auth.hooks";
import { useMedia } from "@repo/api/media/media.hooks";
import { mediaUrl } from "@repo/api/media/media.endpoints";
import type { Portal } from "@repo/api/resources/resources.dto";
import AdaptiveCard from "@/components/shared/AdaptiveCard";
import Button from "@repo/ui/kit/Button";
export default function Media({
  portal,
  trash,
  id,
}: {
  portal: Portal;
  trash: boolean;
  id?: string;
}) {
  const user = useSession(portal).data?.user.id ?? "";
  const { list, upload, change } = useMedia(portal, user, trash);
  const [editing, setEditing] = useState<MediaItem>();
  const root = "/" + portal + "/media";
  const [error, warn] = useState(false);
  const [layout, mode] = useState("list");
  const [term, search] = useRouteValue<string>("term", "");
  const visible = list.data?.filter(
    (m) =>
      (!id || m.id === id) && m.name.toLowerCase().includes(term.toLowerCase()),
  );
  function actions(m: MediaItem) {
    return (
      <div className="flex flex-wrap gap-2 items-center">
        {!trash && (
          <a className="text-primary" href={mediaUrl(portal, m.id, "download")}>
            دانلود
          </a>
        )}
        {(portal === "admin" || m.owner) && (
          <>
            <Button
              size="sm"
              onClick={() => {
                if (trash)
                  return change.mutate({
                    id: m.id,
                    action: "restore",
                  });
                change.reset();
                setEditing(m);
              }}
            >
              {trash ? "بازیابی" : "ویرایش"}
            </Button>
            <button
              onClick={() =>
                confirm(trash ? "حذف دائمی؟" : "انتقال به زباله‌دان؟") &&
                change.mutate({
                  id: m.id,
                  action: trash ? "hard-delete" : "delete",
                })
              }
            >
              {trash ? "حذف دائمی" : "حذف"}
            </button>
          </>
        )}
      </div>
    );
  }
  const page = usePagedList(visible ?? [], (m) => m.name, "media");
  function send(files: File[]) {
    if (!files?.length) return;
    const values = Array.from(files);
    const invalid = values.length > 5 || values.some((f) => f.size > 10485760);
    warn(invalid);
    if (!invalid) upload.mutate(values);
  }
  return (
    <AdaptiveCard>
      {editing && (
        <MediaForm
          item={editing}
          close={() => setEditing(undefined)}
          save={(v) =>
            change.mutate(v, { onSuccess: () => setEditing(undefined) })
          }
          pending={change.isPending}
          error={change.isError}
        />
      )}
      <div dir="rtl" className="space-y-6">
        <div className="flex flex-wrap gap-4 items-center">
          <h3 className="grow">
            {trash ? "زباله‌دان رسانه" : "کتابخانه تصاویر"}
          </h3>
          <Segment value={layout} onChange={(v) => mode(String(v))}>
            <Segment.Item value="grid" className="text-xl px-3">
              <TbLayoutGrid aria-label="شبکه" />
            </Segment.Item>
            <Segment.Item value="list" className="text-xl px-3">
              <TbList aria-label="فهرست" />
            </Segment.Item>
          </Segment>
          <Link href={trash ? root : root + "/trash"}>
            {trash ? "همه تصاویر" : "زباله‌دان"}
          </Link>
        </div>
        {!trash && (
          <FileUploadCard
            key={upload.submittedAt}
            disabled={upload.isPending}
            accept="image/png,image/jpeg,image/webp"
            multiple
            onFilesChange={send}
          />
        )}
        <ListTools>
          <Input
            prefix={<TbSearch />}
            placeholder="جست‌وجوی تصویر"
            value={term}
            onChange={(e) => search(e.target.value)}
          />
        </ListTools>
        {page.controls}
        {!visible?.length && !list.isPending && !list.isError && (
          <div className="grid justify-items-center gap-3 py-10">
            <TbPhoto size={52} />
            {term
              ? "تصویری پیدا نشد"
              : trash
                ? "زباله‌دان خالی است"
                : "هنوز تصویری بارگذاری نشده است"}
          </div>
        )}
        {(error || list.isError || upload.isError || change.isError) && (
          <p role="alert">
            عملیات ناموفق بود. حجم، نوع تصویر یا وابستگی‌ها را بررسی کنید.
          </p>
        )}
        {layout === "list" ? (
          <Records
            rows={page.data}
            fields={[
              [
                "فایل",
                (m) =>
                  trash ? (
                    m.name
                  ) : (
                    <Link href={root + "/" + m.id} className="text-primary">
                      {m.name}
                    </Link>
                  ),
              ],
              ["نوع", (m) => m.mime],
              ["حجم", (m) => Math.ceil(m.size / 1024) + " KB"],
              ["توضیحات", (m) => m.description],
              ["", actions],
            ]}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {page.data.map((m) => (
              <article
                className={
                  layout === "grid"
                    ? "media-tile min-w-0 space-y-3"
                    : "flex flex-wrap gap-4 items-center border-b p-3"
                }
                key={m.id}
              >
                {!trash && (
                  <Link href={root + "/" + m.id}>
                    <Image
                      unoptimized
                      width={480}
                      height={270}
                      src={mediaUrl(portal, m.id, "preview")}
                      alt={m.name}
                      className={
                        layout === "grid"
                          ? "w-full h-auto aspect-video object-contain rounded-2xl"
                          : "size-14 object-cover rounded-xl"
                      }
                    />
                  </Link>
                )}
                <h6 className="truncate">{m.name}</h6>
                <p>
                  {m.mime} · {Math.ceil(m.size / 1024)} KB
                </p>
                <p>{m.description}</p>
                {actions(m)}
              </article>
            ))}
          </div>
        )}
      </div>
    </AdaptiveCard>
  );
}
