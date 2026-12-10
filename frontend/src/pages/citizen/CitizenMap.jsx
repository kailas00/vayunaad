import { DashboardLayout } from "@/components/DashboardLayout";
import { MapView } from "@/components/MapView";
import { useLanguage } from "@/context/LanguageContext";

export default function CitizenMap() {
  const { t } = useLanguage();
  return (
    <DashboardLayout title={t("live_map", "Live Map")} subtitle="See how loud and how clean the air is across your city.">
      <MapView linkBase="/app/explore" />
    </DashboardLayout>
  );
}
