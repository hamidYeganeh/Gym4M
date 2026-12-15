import Workspace from "@/features/engagement/Workspace";
import BusinessDashboard from "@/modules/business/BusinessDashboard";
export default function Page() {
  return (
    <BusinessDashboard>
      <Workspace kind="ads" portal="business" />
    </BusinessDashboard>
  );
}
