"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useArticle } from "@repo/api/community/community.hooks";
import { day } from "./utils";
export function News() {
  const { id } = useParams<{ id: string }>();
  const post = useArticle(id);
  return (
    <article className="panel studio">
      <header>
        <Link href="/discovery">بازگشت به خانه</Link>
        <strong>Gym4Me</strong>
      </header>
      {post.isPending ? (
        "در حال دریافت…"
      ) : post.isError ? (
        "این صفحه در دسترس نیست."
      ) : (
        <>
          <small>{day(post.data.created_at)}</small>
          <h1 className="my-5 text-3xl">{post.data.title}</h1>
          <p className="whitespace-pre-line leading-9">{post.data.body}</p>
        </>
      )}
    </article>
  );
}
