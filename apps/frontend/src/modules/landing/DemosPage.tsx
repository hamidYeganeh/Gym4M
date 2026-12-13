import { LandingHeader, LandingFooter } from "./Navigation";
import { DashboardGallery } from "./DashboardGallery";

export default function DemosPage() {
  return (
    <div id="top">
      <LandingHeader />
      <main>
        <h1 className="mt-16 text-center text-4xl font-black">
          پیش‌نمایش داشبوردها
        </h1>
        <DashboardGallery />
      </main>
      <LandingFooter />
    </div>
  );
}
