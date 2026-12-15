"use client";
import ResourceGroups from "@/features/portal/ResourceGroups";
import Tag from "@repo/ui/kit/Tag";
import Drawer from "@repo/ui/kit/Drawer";
import {
  TbPlus,
  TbSearch,
  TbTrash,
  TbFileSpreadsheet,
  TbArrowRight,
} from "react-icons/tb";
import Link from "next/link";
import { useState } from "react";
import { useSession } from "@repo/api/auth/auth.hooks";
import {
  categories,
  type Resource,
  type Portal,
  type Mutation,
} from "@repo/api/resources/resources.dto";
import {
  useResources,
  useWrite,
  useImport,
  useHistory,
} from "@repo/api/resources/resources.hooks";
import { resourceUrl } from "@repo/api/resources/resources.endpoints";
import { mediaUrl } from "@repo/api/media/media.endpoints";
import Container from "@/components/shared/Container";
import AdaptiveCard from "@/components/shared/AdaptiveCard";
import DataTable from "@/components/shared/DataTable";
import Button from "@repo/ui/kit/Button";
import Input from "@repo/ui/kit/Input";
import { ResourceForm } from "./ResourceForm/ResourceForm";
export default function Resources({
  portal,
  kind,
}: {
  portal: Portal;
  kind: string;
}) {
  const user = useSession(portal).data?.user.id ?? "";
  const [filters, set] = useState({
    page: 1,
    pageSize: 10,
    search: "",
    trash: false,
  });
  const [edit, open] = useState<Resource | null | undefined>();
  const query = useResources(portal, user, kind, filters);
  const write = useWrite(portal, kind);
  const sheet = useImport(portal, kind);
  const history = useHistory(portal, user, kind, edit?.id ?? "");
  function act(id: string, action: Mutation["action"]) {
    if (
      action.includes("delete") &&
      !confirm(
        action === "delete"
          ? "انتقال به زباله‌دان؟"
          : "حذف دائمی و غیرقابل بازگشت؟",
      )
    )
      return;
    write.mutate({ id, action });
  }
  if (!kind)
    return (
      <div className="space-y-6">
        <h3>اطلاعات پایه</h3>
        <ResourceGroups portal={portal} />
      </div>
    );
  return (
    <Container>
      <AdaptiveCard>
        <div className="space-y-6" dir="rtl">
          <div className="flex flex-wrap gap-4 items-center">
            <h3 className="grow">{categories[kind]}</h3>
            <Link className="text-primary" href={"/" + portal + "/resources"}>
              همه منابع
            </Link>
            <Link href={"/" + portal + "/media"}>رسانه‌ها</Link>
          </div>
          {kind && (
            <>
              <div className="flex flex-wrap gap-3">
                <div className="grow">
                  <Input
                    prefix={<TbSearch className="text-xl" />}
                    placeholder="جست‌وجو"
                    value={filters.search}
                    onChange={(e) =>
                      set({ ...filters, page: 1, search: e.target.value })
                    }
                  />
                </div>
                <Button
                  icon={filters.trash ? <TbArrowRight /> : <TbTrash />}
                  onClick={() => {
                    open(undefined);
                    set({ ...filters, page: 1, trash: !filters.trash });
                  }}
                >
                  {filters.trash ? "بازگشت" : "زباله‌دان"}
                </Button>
                {!filters.trash && (
                  <Button
                    icon={<TbPlus />}
                    variant="solid"
                    onClick={() => open(null)}
                  >
                    افزودن
                  </Button>
                )}
              </div>
              {!filters.trash && (
                <div className="flex flex-wrap items-center gap-4">
                  <a
                    className="inline-flex items-center gap-2 font-semibold"
                    href={resourceUrl(portal, kind) + "/export"}
                  >
                    <TbFileSpreadsheet size={19} />
                    خروجی اکسل
                  </a>
                  <label className="cursor-pointer text-primary">
                    ورود اکسل
                    <input
                      className="sr-only"
                      type="file"
                      accept=".xlsx"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (
                          file &&
                          confirm("ردیف‌های این فایل به منابع افزوده شوند؟")
                        )
                          sheet.mutate(file);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {sheet.isPending
                    ? "در حال بررسی…"
                    : sheet.isError
                      ? "ورود انجام نشد. قالب و موارد تکراری را بررسی کنید."
                      : sheet.isSuccess
                        ? "فایل ثبت شد."
                        : ""}
                </div>
              )}
              <Drawer
                width="min(520px,100vw)"
                placement="left"
                isOpen={edit !== undefined}
                onClose={() => open(undefined)}
                onRequestClose={() => open(undefined)}
                title={(edit ? "ویرایش " : "افزودن ") + categories[kind]}
              >
                <div dir="rtl" className="space-y-4">
                  {edit && (
                    <details>
                      <summary>تاریخچه تغییرات</summary>
                      {history.data?.map((h, i) => (
                        <p key={i}>
                          {new Date(h.created_at).toLocaleString("fa-IR")} ·{" "}
                          {h.record.name} · {h.action}
                        </p>
                      ))}
                    </details>
                  )}
                  {edit !== undefined && (
                    <ResourceForm
                      key={edit?.id ?? "new"}
                      row={edit ?? undefined}
                      portal={portal}
                      user={user}
                      kind={kind}
                      close={() => open(undefined)}
                    />
                  )}
                </div>
              </Drawer>
              {(query.isError || write.isError) && (
                <p role="alert">
                  عملیات انجام نشد. وضعیت دسترسی و وابستگی‌ها را بررسی کنید.
                </p>
              )}
              <DataTable<Resource>
                data={query.data?.data ?? []}
                loading={query.isPending}
                noData={!query.data?.data.length}
                pagingData={{
                  pageIndex: filters.page,
                  pageSize: filters.pageSize,
                  total: query.data?.meta.total ?? 0,
                }}
                onPaginationChange={(page) => set({ ...filters, page })}
                onSelectChange={(pageSize) =>
                  set({ ...filters, pageSize, page: 1 })
                }
                columns={[
                  {
                    header: "نام",
                    cell: ({ row: { original: r } }) => (
                      <div className="flex gap-3 items-center">
                        {r.imageId && (
                          <img
                            alt=""
                            className="size-10 rounded-lg object-cover"
                            src={mediaUrl(portal, r.imageId, "preview")}
                          />
                        )}
                        <div>
                          <b>{r.name}</b>
                          <small className="block">{r.description}</small>
                        </div>
                      </div>
                    ),
                  },
                  {
                    header: "وضعیت",
                    cell: ({ row }) => (
                      <Tag
                        className={
                          row.original.isActive
                            ? "bg-emerald-100 text-emerald-800 border-0"
                            : "bg-gray-200 text-gray-700 border-0"
                        }
                      >
                        {row.original.isActive ? "فعال" : "غیرفعال"}
                      </Tag>
                    ),
                  },
                  {
                    header: "عملیات",
                    cell: ({ row: { original: r } }) =>
                      portal === "business" && !r.owner ? (
                        "سراسری"
                      ) : (
                        <div className="flex gap-4">
                          {filters.trash ? (
                            <>
                              <Button
                                size="sm"
                                variant="plain"
                                onClick={() => act(r.id, "restore")}
                              >
                                بازیابی
                              </Button>
                              <Button
                                size="sm"
                                variant="plain"
                                className="text-red-500"
                                onClick={() => act(r.id, "hard-delete")}
                              >
                                حذف دائمی
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                size="sm"
                                variant="plain"
                                className="text-primary"
                                onClick={() => open(r)}
                              >
                                ویرایش
                              </Button>
                              <Button
                                size="sm"
                                variant="plain"
                                onClick={() =>
                                  act(
                                    r.id,
                                    r.isActive ? "deactivate" : "activate",
                                  )
                                }
                              >
                                {r.isActive ? "غیرفعال‌سازی" : "فعال‌سازی"}
                              </Button>
                              <Button
                                size="sm"
                                variant="plain"
                                onClick={() => act(r.id, "delete")}
                              >
                                حذف
                              </Button>
                            </>
                          )}
                        </div>
                      ),
                  },
                ]}
              />
            </>
          )}
        </div>
      </AdaptiveCard>
    </Container>
  );
}
