"use client";
import "./panels.css";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { Icon, TbMenu2, TbLogout } from "@repo/icons";
import ConfigProvider from "@repo/ui/kit/ConfigProvider";
import Tooltip from "@repo/ui/kit/Tooltip";
import Menu from "@repo/ui/kit/Menu";
import Avatar from "@repo/ui/kit/Avatar";
import Drawer from "@repo/ui/kit/Drawer";
import Button from "@repo/ui/kit/Button";
import { usePermissions } from "@repo/api/users/users.hooks";
import { useSession } from "@repo/api/auth/auth.hooks";
import PanelLoading from "./PanelLoading";
import { useLogout } from "@repo/api/auth/auth.hooks";
import type { Portal } from "@repo/api/resources/resources.dto";
import Header from "@/components/template/Header";
import { StackedLayout } from "@/components/StackedLayout";
import { domains, links, sections, matchesMenuTitle } from "./navigation";
import { useQuery } from "@tanstack/react-query";
import { rolesClient } from "@repo/api/roles/roles.client";
function RoleAlerts() {
  const can = usePermissions();
  const id = useSession("admin").data?.user.id;
  const { data } = useQuery({
    queryKey: ["roles", "alerts", id],
    enabled: !!id && (can("users") || can("users.read")),
    queryFn: ({ signal }) =>
      rolesClient.list(
        { page: 1, status: "pending", role: "business" },
        signal,
      ),
    refetchInterval: 15000,
  });
  if (!can("users") && !can("users.read")) return null;
  return (
    <details
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape") e.currentTarget.open = false;
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget))
          e.currentTarget.open = false;
      }}
    >
      <summary
        className="relative grid size-11 cursor-pointer place-items-center rounded-full hover:bg-gray-400/10 list-none"
        aria-label="اعلان‌ها"
      >
        <Icon name="bell-1" size={23} />
        {!!data?.length && (
          <span className="absolute end-0 top-0 rounded-full bg-error text-white px-1.5 text-xs">
            {data.length === 25 ? "۲۵+" : data.length.toLocaleString("fa-IR")}
          </span>
        )}
      </summary>
      <div className="absolute -end-24 sm:end-0 top-full mt-2 z-50 w-80 max-w-[90vw] rounded-2xl bg-white dark:bg-gray-900 shadow-xl border p-4">
        <h5 className="pb-3">اعلان‌ها</h5>
        <div className="max-h-[45vh] overflow-auto divide-y">
          {data?.map((item) => (
            <Link
              key={item.id}
              href="/admin/users/roles"
              onClick={(e) =>
                e.currentTarget.closest("details")?.removeAttribute("open")
              }
              className="flex items-center gap-3 py-3 hover:text-primary"
            >
              <Avatar shape="circle">{item.name[0]}</Avatar>
              <span className="grid gap-1">
                <b>{item.name}</b>درخواست نقش کسب‌وکار
                <time className="text-xs">
                  {new Date(item.submittedAt).toLocaleString("fa-IR")}
                </time>
              </span>
            </Link>
          ))}
          {data?.length === 0 && <p>درخواست جدیدی وجود ندارد.</p>}
        </div>
        <Link
          onClick={(e) =>
            e.currentTarget.closest("details")?.removeAttribute("open")
          }
          className="block rounded-xl bg-primary p-3 mt-3 text-center font-bold"
          href="/admin/users/roles"
        >
          مشاهده همه درخواست‌ها
        </Link>
      </div>
    </details>
  );
}
function Sidebar({
  portal,
  close,
  collapsed = false,
  expand,
}: {
  portal: Portal;
  close: () => void;
  collapsed?: boolean;
  expand?: () => void;
}) {
  const path = usePathname();
  const router = useRouter();
  const root = "/" + portal;
  const can = usePermissions(portal);
  const [search, setSearch] = useState("");
  const groups = sections(portal)
    .map((g) => ({
      ...g,
      items: g.items.filter(([p]) =>
        p === "/business-applications"
          ? can("businesses")
          : portal === "business" ||
            (!p.startsWith("/community") && !["/crm", "/ads"].includes(p)) ||
            can("community"),
      ),
    }))
    .filter((g) => g.items.length);
  const active =
    groups
      .flatMap((group, index) =>
        group.items.map(([url]) => ({ url: root + url, index })),
      )
      .filter(({ url }) => path === url || path.startsWith(url + "/"))
      .sort((a, b) => b.url.length - a.url.length)[0]?.index ?? 0;
  const current = active;
  const group = groups[current];
  function done() {
    setSearch("");
    close();
  }

  return (
    <div dir="rtl" className="flex h-full w-full">
      <div className="stacked-side-nav-mini overflow-y-auto shrink-0 w-16 xl:w-20 border-e bg-white dark:bg-gray-900 flex flex-col items-center gap-3 py-4">
        <Link
          href={root}
          onClick={done}
          aria-label="صفحه اصلی"
          className="mb-4"
        >
          <Image src="/gym4me.png" alt="" width={40} height={40} />
        </Link>
        {groups.map((item, i) => {
          const Icon = item.items[0][2];
          return (
            <Tooltip title={item.title} placement="left" key={item.title}>
              <Button
                aria-label={item.title}
                aria-pressed={i === current}
                variant="plain"
                className={
                  i === current ? "!bg-primary-subtle !text-primary" : ""
                }
                icon={<Icon size={24} />}
                onClick={() => {
                  router.push(root + item.items[0][0]);
                  expand?.();
                }}
              />
            </Tooltip>
          );
        })}
      </div>
      {!collapsed && (
        <div className="portal-nav stacked-side-nav-secondary flex-1 min-w-0 bg-white dark:bg-gray-900 flex flex-col">
          <div className="px-5 py-5">
            <div className="text-xs mb-1">
              {portal === "admin" ? "مدیریت جیم‌فورمی" : "پنل کسب‌وکار"}
            </div>
            <h5>{search.trim() ? "نتایج جست‌وجو" : group.title}</h5>
            <input
              className="portal-search"
              type="search"
              aria-label="جست‌وجو در منو"
              placeholder="جست‌وجو در منو…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setSearch("");
              }}
            />
          </div>
          <div
            className="overflow-y-auto grow px-3 pb-6"
            style={{ scrollbarWidth: "thin" }}
          >
            {search.trim() ? (
              <MenuResults
                root={root}
                groups={groups}
                search={search}
                close={done}
              />
            ) : (
              <Menu
                key={group.title}
                defaultActiveKeys={[path]}
                menuItemHeight={44}
              >
                <section key={group.title} className="mb-5">
                  {group.items.map(([to, title, Icon]) => (
                    <Link
                      key={to}
                      href={root + to}
                      onClick={done}
                      aria-current={path === root + to ? "page" : undefined}
                    >
                      <Menu.MenuItem eventKey={root + to}>
                        <span className="flex items-center gap-3">
                          <Icon size={21} />
                          {title}
                        </span>
                      </Menu.MenuItem>
                    </Link>
                  ))}
                  {group.items[0][0] === "/resources" &&
                    domains.map(([domain, title, Icon]) => {
                      const active = path.startsWith(
                        root + "/resources/" + domain + "/",
                      );
                      return (
                        <Menu.MenuCollapse
                          key={domain}
                          expanded={active}
                          active={active}
                          eventKey={domain}
                          label={
                            <span className="flex items-center gap-3">
                              <Icon size={21} />
                              {title}
                            </span>
                          }
                        >
                          {links(domain).map(({ key, title }) => {
                            const href = root + "/resources/" + key;
                            return (
                              <Link
                                key={key}
                                href={href}
                                onClick={done}
                                aria-current={
                                  path === href ? "page" : undefined
                                }
                              >
                                <Menu.MenuItem eventKey={href}>
                                  <span className="flex items-center gap-2 ps-4">
                                    {title}
                                  </span>
                                </Menu.MenuItem>
                              </Link>
                            );
                          })}
                        </Menu.MenuCollapse>
                      );
                    })}
                </section>
              </Menu>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
export default function PortalLayout({
  portal,
  name,
  children,
}: {
  portal: Portal;
  name: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobile, setMobile] = useState(false);
  const [hidden, hide] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const logout = useLogout(portal);
  const session = useSession(portal);
  const close = () => setMobile(false);
  if (session.isPending) return <PanelLoading />;
  return (
    <ConfigProvider
      value={{
        direction: "rtl",
        locale: "fa",
        mode: resolvedTheme === "light" ? "light" : "dark",
        controlSize: "md",
      }}
    >
      <StackedLayout
        navigation={
          <aside
            className={
              "stacked-side-nav !flex-none hidden xl:flex border-e " +
              (hidden ? "w-16 xl:w-20" : "w-[300px] xl:w-[320px]")
            }
          >
            <Sidebar
              key={pathname}
              portal={portal}
              close={close}
              collapsed={hidden}
              expand={() => hide(false)}
            />
          </aside>
        }
        header={
          <Header
            headerStart={
              <div className="flex items-center gap-3">
                <Button
                  aria-label="منوی اصلی"
                  variant="plain"
                  icon={<TbMenu2 />}
                  onClick={() =>
                    window.innerWidth < 1280 ? setMobile(true) : hide(!hidden)
                  }
                />
                <span className="hidden sm:block font-semibold">
                  {portal === "admin" ? "مدیریت سامانه" : "کسب‌وکار"}
                </span>
              </div>
            }
            headerEnd={
              <div className="flex items-center gap-2">
                {portal === "admin" && <RoleAlerts />}
                <AnimatedThemeToggler
                  className="grid place-items-center size-12 rounded-xl cursor-pointer hover:bg-gray-400/10"
                  theme={resolvedTheme === "light" ? "light" : "dark"}
                  onThemeChange={setTheme}
                />
                <details
                  className="relative"
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget))
                      e.currentTarget.open = false;
                  }}
                >
                  <summary
                    aria-label="حساب کاربری"
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <Avatar
                      shape="circle"
                      className="bg-primary-subtle text-primary"
                    >
                      {name.trim()[0] || "G"}
                    </Avatar>
                    <b className="hidden sm:inline">{name}</b>
                    <Icon name="chevron-fat-down" size={18} />
                  </summary>
                  <div className="absolute left-0 z-50 top-full mt-2 rounded-xl bg-white dark:bg-gray-900 shadow-xl p-2 min-w-36">
                    <Button
                      variant="plain"
                      icon={<TbLogout />}
                      title="خروج"
                      aria-label="خروج"
                      loading={logout.isPending}
                      onClick={() =>
                        logout.mutate(undefined, {
                          onSuccess: () =>
                            location.replace("/" + portal + "/auth/sign-in"),
                        })
                      }
                    >
                      خروج
                    </Button>
                  </div>
                </details>
              </div>
            }
          />
        }
      >
        <Drawer
          isOpen={mobile}
          placement="right"
          width="min(340px,100vw)"
          onClose={close}
          onRequestClose={close}
          title="منوی اصلی"
          bodyClass="!p-0"
        >
          <Sidebar portal={portal} close={close} />
        </Drawer>
        <div className="gym-panel p-3 sm:p-5 xl:p-8 mx-auto max-w-[1600px] w-full min-w-0">
          {logout.isError && <p role="alert">خروج ناموفق بود</p>}
          {children}
        </div>
      </StackedLayout>
    </ConfigProvider>
  );
}

function MenuResults({
  root,
  groups,
  search,
  close,
}: {
  root: string;
  groups: ReturnType<typeof sections>;
  search: string;
  close: () => void;
}) {
  const resources = domains.flatMap(([id, , Icon]) =>
    links(id).map(
      (link) => ["/resources/" + link.key, link.title, Icon] as const,
    ),
  );
  const matches = [
    ...groups.flatMap((group) => group.items),
    ...resources,
  ].filter(([, title]) => matchesMenuTitle(title, search));
  return (
    <div className="portal-results">
      {matches.length ? (
        matches.map(([to, title, Icon]) => (
          <Link key={to} href={root + to} onClick={close}>
            <Icon aria-hidden />
            {title}
          </Link>
        ))
      ) : (
        <p role="status">صفحه‌ای پیدا نشد.</p>
      )}
    </div>
  );
}
