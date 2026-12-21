import Services from "@/features/community/Services";
import BusinessDashboard from "@/modules/business/BusinessDashboard";
export default function Page() {
  return (
    <BusinessDashboard>
      <Services portal="business" />
    </BusinessDashboard>
  );
}
