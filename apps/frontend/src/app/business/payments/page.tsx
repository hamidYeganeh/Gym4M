import BusinessDashboard from "@/modules/business/BusinessDashboard";
import Ledger from "@/features/businesses/Ledger";
export default function Page() {
  return (
    <BusinessDashboard>
      <Ledger portal="business" />
    </BusinessDashboard>
  );
}
