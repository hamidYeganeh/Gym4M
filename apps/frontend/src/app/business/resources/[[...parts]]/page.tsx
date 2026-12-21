import ResourceDetail from "@/features/resources/ResourceDetail";
import { notFound } from "next/navigation";
import Resources from "@/features/resources/Resources";
import BusinessDashboard from "@/modules/business/BusinessDashboard";
import { categories } from "@repo/api/resources/resources.dto";
export default async function Page({
  params,
}: {
  params: Promise<{ parts?: string[] }>;
}) {
  const parts = (await params).parts ?? [];
  if (parts.length > 3) notFound();
  const path = parts.slice(0, 2).join("/");
  const id = parts[2];
  if (id && !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id))
    notFound();
  if (path && !Object.hasOwn(categories, path)) notFound();
  return (
    <BusinessDashboard>
      {id ? (
        <ResourceDetail portal="business" key={id} kind={path} id={id} />
      ) : (
        <Resources portal="business" key={path} kind={path} />
      )}
    </BusinessDashboard>
  );
}
