"use client";
import { useState } from "react";
import Link from "next/link";
import { TbChevronLeft } from "@repo/icons";
import Card from "@repo/ui/kit/Card";
import Avatar from "@repo/ui/kit/Avatar";
import { domains, links, matchesMenuTitle } from "./navigation";
export default function ResourceGroups({ portal }: { portal: string }) {
  const [query, setQuery] = useState("");
  const groups = domains
    .map(([id, title, Icon]) => ({
      id,
      title,
      Icon,
      items: links(id).filter(
        (link) =>
          matchesMenuTitle(title, query) || matchesMenuTitle(link.title, query),
      ),
    }))
    .filter((group) => group.items.length);
  return (
    <>
      <input
        className="portal-search"
        type="search"
        placeholder="جست‌وجوی دسته یا منبع…"
        aria-label="جست‌وجوی دسته یا منبع"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {!groups.length && <p role="status">دسته‌ای با این نام پیدا نشد.</p>}
      <div className="resource-groups grid gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {groups.map(({ id, title, Icon, items }) => (
          <Card key={id}>
            <div className="flex items-center gap-3 mb-4">
              <Avatar
                className="bg-primary-subtle text-primary"
                icon={<Icon />}
              />
              <h5>{title}</h5>
              <small className="ms-auto">
                {items.length.toLocaleString("fa-IR")}
              </small>
            </div>
            {items.map((link) => (
              <Link
                className="flex items-center justify-between rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 px-2 py-2.5"
                href={"/" + portal + "/resources/" + link.key}
                key={link.key}
              >
                {link.title}
                <TbChevronLeft />
              </Link>
            ))}
          </Card>
        ))}
      </div>
    </>
  );
}
