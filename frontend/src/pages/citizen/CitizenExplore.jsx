import { DashboardLayout } from "@/components/DashboardLayout";
import { ExploreView } from "@/components/ExploreView";
import { CompareAreas } from "@/components/CompareAreas";
import { useSearchParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";

export default function CitizenExplore() {
  const { t } = useLanguage();
  const [params] = useSearchParams();
  const hasArea = params.get("area");
  return (
    <DashboardLayout title={t("check_area", "Check an Area")} subtitle="Look up any neighbourhood, or compare a few to find a quieter one.">
      <ExploreView />
      {!hasArea && <div className="mt-10"><CompareAreas /></div>}
    </DashboardLayout>
  );
}
