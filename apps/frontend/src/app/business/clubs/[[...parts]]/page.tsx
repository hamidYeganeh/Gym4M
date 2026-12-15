import BusinessDashboard from "@/modules/business/BusinessDashboard";
import ClubPages from "@/features/businesses/ClubPages";
export default async function Page({
  params,
}: {
  params: Promise<{ parts?: string[] }>;
}) {
  return (
    <BusinessDashboard>
      <ClubPages portal="business" parts={(await params).parts} />
    </BusinessDashboard>
  );
}
