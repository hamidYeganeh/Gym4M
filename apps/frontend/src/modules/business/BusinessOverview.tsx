import Records from "@/components/shared/Records";
import Image from "next/image";
import DashboardHeader from "@/features/portal/DashboardHeader";
import ClubOverview from "./ClubOverview";
import { useNotifications } from "@repo/api/notifications/notifications.hooks";
import { date } from "@/features/businesses/labels";

import Link from "next/link";
import {
  TbPhoto,
  TbUpload,
  TbChevronLeft,
  TbTrash,
  TbCategory,
} from "@repo/icons";
import { useMedia } from "@repo/api/media/media.hooks";
import { mediaUrl } from "@repo/api/media/media.endpoints";

import Avatar from "@repo/ui/kit/Avatar";
import AdaptiveCard from "@/components/shared/AdaptiveCard";
import ResourceOverview from "@/features/portal/ResourceOverview";
export default function BusinessOverview({
  user,
  name,
}: {
  user: string;
  name: string;
}) {
  const { list } = useMedia("business", user);
  const inbox = useNotifications(user, "business");
  const mine = list.data?.filter((item) => item.owner === user);
  return (
    <main className="space-y-6">
      <DashboardHeader portal="business" name={name} />
      <Link
        href="/business?apply=1"
        className="inline-flex items-center gap-2 font-semibold text-primary"
      >
        ثبت درخواست همکاری
      </Link>
      <ClubOverview />
      <AdaptiveCard>
        <details>
          <summary className="cursor-pointer font-semibold">
            اعلان‌های کسب‌وکار
          </summary>
          {inbox.isError ? (
            <button onClick={() => inbox.refetch()}>
              دریافت دوباره اعلان‌ها
            </button>
          ) : inbox.isPending ? (
            "در حال دریافت…"
          ) : inbox.data.length ? (
            <div className="max-h-72 overflow-auto">
              <Records
                rows={inbox.data}
                fields={[
                  ["اعلان", (r) => r.message],
                  ["زمان", (r) => date(r.createdAt)],
                ]}
              />
            </div>
          ) : (
            "اعلانی ثبت نشده است."
          )}
        </details>
      </AdaptiveCard>

      <ResourceOverview portal="business" />
      <div className="grid gap-6 xl:grid-cols-3 items-start">
        <AdaptiveCard>
          <h5 className="mb-5">دسترسی سریع</h5>
          {(
            [
              ["resources", "اطلاعات پایه", TbCategory],
              ["media", "کتابخانه تصاویر", TbPhoto],
              ["media/trash", "زباله‌دان", TbTrash],
            ] as const
          ).map(([path, label, Icon]) => (
            <Link
              className="flex items-center gap-3 py-3 hover:text-primary"
              key={path}
              href={"/business/" + path}
            >
              <Avatar
                size={36}
                className="bg-primary-subtle text-primary"
                icon={<Icon />}
              />
              <span className="grow">{label}</span>
              <TbChevronLeft />
            </Link>
          ))}
        </AdaptiveCard>
        <AdaptiveCard className="xl:col-span-2">
          <div className="flex items-center justify-between gap-3 mb-5">
            <h5>آخرین تصاویر من</h5>
            <Link
              href="/business/media"
              className="text-primary flex items-center gap-2"
            >
              <TbUpload aria-hidden /> مدیریت و بارگذاری
            </Link>
          </div>
          {mine?.length ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {mine.slice(0, 6).map((m) => (
                <Link
                  key={m.id}
                  href={"/business/media/" + m.id}
                  className="min-w-0"
                >
                  <Image
                    unoptimized
                    width={480}
                    height={270}
                    alt={m.name}
                    src={mediaUrl("business", m.id, "preview")}
                    className="aspect-video rounded-xl object-cover w-full h-auto"
                  />
                  <p className="mt-2 truncate">{m.name}</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-10">
              <TbPhoto size={40} />
              {list.isError
                ? "دریافت تصاویر ناموفق بود"
                : list.isPending
                  ? "در حال دریافت…"
                  : "هنوز تصویری بارگذاری نکرده‌اید"}
            </div>
          )}
        </AdaptiveCard>
      </div>
    </main>
  );
}
