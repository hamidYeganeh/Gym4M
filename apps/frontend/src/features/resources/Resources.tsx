"use client";
import KitSelect from "@/components/shared/KitSelect";
import {
  ListTools,
  useRouteValue,
  useOrder,
} from "@/features/portal/ListTools";
import { downloadRows } from "../businesses/download";
import { resourcesClient } from "@repo/api/resources/resources.client";
import ResourceGroups from "@/features/portal/ResourceGroups";
import Switcher from "@repo/ui/kit/Switcher";
import { TbDotsVertical, TbPhoto } from "react-icons/tb";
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
  useSeed,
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
  const [search, find] = useRouteValue<string>("q", "");
  const [active, choose] = useRouteValue<string>("active", "");
  const [trash, showTrash] = useRouteValue<boolean>("trash", false);
  const [paging, set] = useState({
    page: 1,
    pageSize: 10,
    sortBy: "name",
    sortOrder: "asc",
  });
  const filters = {
    ...paging,
    search,
    trash,
    isActive: active ? active === "yes" : undefined,
  };
  async function exportResources() {
    const lines = [["name", "description", "parentId", "iconName", "وضعیت"]];
    const controller = new AbortController();
    for (let page = 1; ; page++) {
      const batch = await resourcesClient.list(
        portal,
        kind,
        { ...filters, page, pageSize: 200 },
        controller.signal,
      );
      for (const row of batch.data)
        lines.push([
          row.name,
          row.description ?? "",
          row.parentId ?? "",
          row.iconName ?? "",
          row.isActive ? "فعال" : "غیرفعال",
        ]);
      if (!batch.data.length || lines.length - 1 >= batch.meta.total) break;
    }
    return downloadRows(lines, "resources");
  }
  const [edit, open] = useState<Resource | null | undefined>();
  const query = useResources(portal, user, kind, filters);
  const write = useWrite(portal, kind);
  const sheet = useSeed(portal, kind);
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
                <ListTools download={exportResources}>
                  <div className="grow">
                    <Input
                      prefix={<TbSearch className="text-xl" />}
                      placeholder="جست‌وجو"
                      value={filters.search}
                      onChange={(e) => {
                        find(e.target.value);
                        set({ ...paging, page: 1 });
                      }}
                    />
                  </div>
                  <KitSelect
                    className="rounded-xl dark:bg-gray-800"
                    value={active}
                    onChange={(e) => {
                      choose(e.target.value);
                      set({ ...paging, page: 1 });
                    }}
                  >
                    <option value="">همه وضعیت‌ها</option>
                    <option value="yes">فعال</option>
                    <option value="no">غیرفعال</option>
                  </KitSelect>
                </ListTools>
                <Button
                  icon={filters.trash ? <TbArrowRight /> : <TbTrash />}
                  onClick={() => {
                    open(undefined);
                    showTrash(!trash);
                    set({ ...paging, page: 1 });
                  }}
                >
                  {filters.trash ? "بازگشت" : "زباله‌دان"}
                </Button>
                {!trash && (
                  <Button
                    loading={sheet.isPending}
                    onClick={() =>
                      sheet.mutate(undefined, {
                        onSuccess: () => set({ ...paging, page: 1 }),
                      })
                    }
                  >
                    افزودن داده‌های اولیه
                  </Button>
                )}{" "}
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
              {sheet.isError ? (
                <p role="alert">افزودن اطلاعات انجام نشد</p>
              ) : sheet.isSuccess ? (
                <p role="status">
                  {sheet.data.count.toLocaleString("fa-IR")} مورد جدید اضافه شد
                </p>
              ) : null}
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
              <div className="resources-table">
                <DataTable<Resource>
                  onSort={({ key, order }) =>
                    set({
                      ...paging,
                      page: 1,
                      sortBy: key === "isActive" ? "isActive" : "name",
                      sortOrder: order || "asc",
                    })
                  }
                  data={query.isFetching ? [] : (query.data?.data ?? [])}
                  loading={query.isPending || query.isFetching}
                  noData={!query.data?.data.length}
                  pagingData={{
                    pageIndex: filters.page,
                    pageSize: filters.pageSize,
                    total: query.data?.meta.total ?? 0,
                  }}
                  onPaginationChange={(page) => set({ ...paging, page })}
                  onSelectChange={(pageSize) =>
                    set({ ...paging, pageSize, page: 1 })
                  }
                  columns={[
                    {
                      id: "toggle",
                      header: "",
                      enableSorting: false,
                      cell: ({ row: { original: r } }) =>
                        !trash && (
                          <Switcher
                            aria-label={"وضعیت " + r.name}
                            checked={r.isActive}
                            disabled={
                              write.isPending ||
                              (portal === "business" && !r.owner)
                            }
                            onChange={() =>
                              act(r.id, r.isActive ? "deactivate" : "activate")
                            }
                          />
                        ),
                    },
                    {
                      header: "نام",
                      accessorKey: "name",
                      cell: ({ row: { original: r } }) => (
                        <div className="flex gap-3 items-center">
                          {!r.imageId ? (
                            <span className="grid place-items-center size-10 shrink-0 border rounded-xl">
                              <TbPhoto size={20} />
                            </span>
                          ) : (
                            <img
                              alt=""
                              className="size-10 rounded-lg object-cover"
                              src={mediaUrl(portal, r.imageId, "preview")}
                            />
                          )}
                          <div className="truncate">
                            <Link
                              className="font-bold hover:text-primary"
                              href={
                                "/" + portal + "/resources/" + kind + "/" + r.id
                              }
                            >
                              {r.name}
                            </Link>
                            <small className="block truncate">
                              {r.description}
                            </small>
                          </div>
                        </div>
                      ),
                    },
                    {
                      header: "وضعیت",
                      accessorKey: "isActive",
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
                          <>
                            <Button
                              size="sm"
                              variant="plain"
                              aria-label={"عملیات " + r.name}
                              popoverTarget={"actions-" + r.id}
                              icon={<TbDotsVertical />}
                              onClick={(e) => {
                                const box =
                                  e.currentTarget.getBoundingClientRect();
                                const m = document.getElementById(
                                  "actions-" + r.id,
                                )!;
                                m.style.left =
                                  Math.max(
                                    8,
                                    Math.min(window.innerWidth - 164, box.left),
                                  ) + "px";
                                m.style.top =
                                  (box.bottom + 110 > window.innerHeight
                                    ? box.top - 108
                                    : box.bottom) + "px";
                              }}
                            />
                            <div
                              popover="auto"
                              dir="rtl"
                              id={"actions-" + r.id}
                              className="resource-menu rounded-xl p-2 w-36 bg-white dark:bg-gray-800"
                              onClick={(e) => e.currentTarget.hidePopover()}
                            >
                              <Button
                                className="w-full"
                                variant="plain"
                                size="sm"
                                onClick={() =>
                                  filters.trash ? act(r.id, "restore") : open(r)
                                }
                              >
                                {filters.trash ? "بازیابی" : "ویرایش"}
                              </Button>
                              <Button
                                className="w-full !text-red-500"
                                variant="plain"
                                size="sm"
                                onClick={() =>
                                  act(
                                    r.id,
                                    filters.trash ? "hard-delete" : "delete",
                                  )
                                }
                              >
                                {filters.trash ? "حذف دائمی" : "حذف"}
                              </Button>
                            </div>
                          </>
                        ),
                    },
                  ]}
                />
              </div>
            </>
          )}
        </div>
      </AdaptiveCard>
    </Container>
  );
}
