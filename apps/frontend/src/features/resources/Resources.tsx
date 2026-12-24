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
import Accordion from "@repo/ui/Accordion";
import { Icon, isIconName, TbPhoto } from "@repo/icons";
import Tag from "@repo/ui/kit/Tag";
import Drawer from "@repo/ui/kit/Drawer";
import {
  TbPlus,
  TbSearch,
  TbTrash,
  TbFileSpreadsheet,
  TbArrowRight,
} from "@repo/icons";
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
import RowActions from "@/components/shared/RowActions";
import DataTable from "@/components/shared/DataTable";
import Button from "@repo/ui/kit/Button";
import Input from "@repo/ui/kit/Input";
import { actions } from "./actions";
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
    const lines = [
      [
        "name",
        "description",
        "parentId",
        "iconName",
        "latitude",
        "longitude",
        "وضعیت",
      ],
    ];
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
          String(row.latitude ?? ""),
          String(row.longitude ?? ""),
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
  const [selection, select] = useState<{ scope: string; ids: string[] }>({
    scope: "",
    ids: [],
  });
  const scope = JSON.stringify([user, portal, kind, filters]);
  const pending = write.isPending ? write.variables : undefined;
  const affected = (id: string) =>
    pending?.id === id || pending?.ids?.includes(id);
  const rows = (query.data?.data ?? []).flatMap((row) => {
    if (!affected(row.id)) return [row];
    if (pending?.action === "activate" || pending?.action === "deactivate")
      return [{ ...row, isActive: pending.action === "activate" }];
    return [];
  });
  const selected = (query.data?.data ?? [])
    .filter(
      (r) =>
        selection.scope === scope &&
        selection.ids.includes(r.id) &&
        (portal !== "business" || r.owner),
    )
    .map((r) => r.id);
  function bulk(action: "activate" | "deactivate" | "delete" | "restore") {
    if (
      action === "delete" &&
      !confirm("انتقال موارد انتخاب‌شده به زباله‌دان؟")
    )
      return;
    write.mutate(
      { ids: selected, action },
      { onSuccess: () => select({ scope, ids: [] }) },
    );
  }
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
        <Button loading={sheet.isPending} onClick={() => sheet.mutate(true)}>
          افزودن داده‌های اولیه همه منابع
        </Button>
        {sheet.isError && <p role="alert">افزودن اطلاعات انجام نشد</p>}
        {sheet.isSuccess && (
          <p role="status">
            {sheet.data.count.toLocaleString("fa-IR")} مورد جدید اضافه شد
          </p>
        )}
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
              <div className="resource-tools flex items-center gap-2">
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
                    loading={sheet.isPending && !sheet.variables}
                    disabled={sheet.isPending || write.isPending}
                    onClick={() =>
                      sheet.mutate(false, {
                        onSuccess: () => set({ ...paging, page: 1 }),
                      })
                    }
                  >
                    افزودن داده‌های اولیه
                  </Button>
                )}
                {!trash && (
                  <Button
                    loading={sheet.isPending && sheet.variables}
                    disabled={sheet.isPending || write.isPending}
                    onClick={() =>
                      sheet.mutate(true, {
                        onSuccess: () => set({ ...paging, page: 1 }),
                      })
                    }
                  >
                    افزودن داده‌های اولیه همه منابع
                  </Button>
                )}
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
                    <Accordion title="تاریخچه تغییرات">
                      {history.isPending && <p role="status">در حال دریافت…</p>}
                      {history.isError && (
                        <p role="alert">دریافت تاریخچه ممکن نشد.</p>
                      )}
                      {history.data?.length === 0 && (
                        <p>تغییری ثبت نشده است.</p>
                      )}
                      <div className="max-h-60 overflow-y-auto">
                        {history.data?.map((h, i) => (
                          <p
                            key={i}
                            className="flex flex-wrap gap-2 items-center justify-between py-2 border-b border-gray-400/20"
                          >
                            <b>{actions[h.action] ?? h.action}</b>
                            <span>{h.record.name}</span>
                            <time className="text-xs">
                              {new Date(h.created_at).toLocaleString("fa-IR")}
                            </time>
                          </p>
                        ))}
                      </div>
                    </Accordion>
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
              <div dir="rtl" className="resources-table">
                {selected.length > 0 && (
                  <div className="flex flex-wrap gap-2 items-center mb-3">
                    <span>
                      {selected.length.toLocaleString("fa-IR")} انتخاب شده
                    </span>
                    {(trash
                      ? (["restore"] as const)
                      : (["activate", "deactivate", "delete"] as const)
                    ).map((action) => (
                      <Button
                        key={action}
                        disabled={write.isPending || sheet.isPending}
                        loading={pending?.action === action && !!pending.ids}
                        onClick={() => bulk(action)}
                      >
                        {
                          {
                            activate: "فعال‌سازی",
                            deactivate: "غیرفعال‌سازی",
                            delete: "انتقال به زباله‌دان",
                            restore: "بازیابی",
                          }[action]
                        }
                      </Button>
                    ))}
                  </div>
                )}
                <DataTable<Resource>
                  key={scope}
                  selectable
                  canSelect={(r) => portal !== "business" || !!r.owner}
                  checkboxChecked={(r) => selected.includes(r.id)}
                  indeterminateCheckboxChecked={(items) =>
                    items.some((r) => r.getCanSelect()) &&
                    items.every(
                      (r) =>
                        !r.getCanSelect() || selected.includes(r.original.id),
                    )
                  }
                  onCheckBoxChange={(checked, r) =>
                    select({
                      scope,
                      ids: checked
                        ? [...selected, r.id]
                        : selected.filter((id) => id !== r.id),
                    })
                  }
                  onIndeterminateCheckBoxChange={(checked, items) =>
                    select({
                      scope,
                      ids: checked
                        ? items
                            .filter((r) => r.getCanSelect())
                            .map((r) => r.original.id)
                        : [],
                    })
                  }
                  onSort={({ key, order }) =>
                    set({
                      ...paging,
                      page: 1,
                      sortBy: key === "isActive" ? "isActive" : "name",
                      sortOrder: order || "asc",
                    })
                  }
                  data={rows}
                  loading={query.isPending}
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
                            isLoading={!!affected(r.id)}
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
                              {isIconName(r.iconName) ? (
                                <Icon name={r.iconName} size={24} />
                              ) : (
                                <TbPhoto size={20} />
                              )}
                            </span>
                          ) : (
                            <img
                              alt=""
                              className="size-10 rounded-lg object-cover"
                              src={mediaUrl(portal, r.imageId, "preview")}
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <Link
                              className="block font-bold heading-text hover:text-primary break-words"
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
                      id: "actions",
                      header: "",
                      enableSorting: false,
                      cell: ({ row: { original: r } }) =>
                        portal === "business" && !r.owner ? (
                          "سراسری"
                        ) : (
                          <RowActions
                            label={"عملیات " + r.name}
                            disabled={write.isPending || sheet.isPending}
                            loading={!!affected(r.id)}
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
                          </RowActions>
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
