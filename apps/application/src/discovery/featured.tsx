"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useSession } from "@repo/api/auth/auth.hooks";
import { useFeatured } from "@repo/api/engagement/engagement.hooks";
import { list } from "./utils";
export function Featured() {
  const { ad, track } = useFeatured();
  const user = useSession("account").data?.user.id;
  const ref = useRef<HTMLAnchorElement>(null);
  const id = ad?.id;
  useEffect(() => {
    if (!user || !id || !ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && entry.intersectionRatio >= 0.5) {
          track({ id, clicked: false });
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [user, id, track]);
  if (!ad?.id || Date.parse(ad.ends) <= Date.now()) return null;
  return (
    <Link
      ref={ref}
      href={list + "/" + ad.club}
      onClick={() => user && track({ id: ad.id, clicked: true })}
      style={{
        display: "grid",
        gap: 6,
        padding: 18,
        borderRadius: 22,
        marginBlock: 12,
        color: "#fff",
        background: "linear-gradient(115deg,#142c25,#101315)",
        overflowWrap: "anywhere",
      }}
    >
      <small style={{ color: "#b4fb64" }}>تبلیغ · {ad.name}</small>
      <strong style={{ fontSize: 20 }}>{ad.title}</strong>
      <span>{ad.copy}</span>
      <b style={{ color: "#b4fb64" }}>مشاهده سانس‌ها ←</b>
    </Link>
  );
}
