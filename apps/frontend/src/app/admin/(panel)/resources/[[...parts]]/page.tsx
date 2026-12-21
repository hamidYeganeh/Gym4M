import ResourceDetail from "@/features/resources/ResourceDetail";
import { notFound } from "next/navigation";
import Resources from "@/features/resources/Resources";
import { requireUserManagement } from "@/modules/admin/auth/requireAdminSession";
import { categories } from "@repo/api/resources/resources.dto";
export default async function Page({
  params,
}: {
  params: Promise<{ parts?: string[] }>;
}) {
  await requireUserManagement();
  const parts = (await params).parts ?? [];
  if (parts.length > 3) notFound();
  const path = parts.slice(0, 2).join("/");
  const id = parts[2];
  if (id && !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id))
    notFound();
  if (path && !Object.hasOwn(categories, path)) notFound();
  return id ? (
    <ResourceDetail portal="admin" key={id} kind={path} id={id} />
  ) : (
    <Resources portal="admin" key={path} kind={path} />
  );
}
