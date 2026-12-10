import { DashboardLayout } from "@/components/DashboardLayout";
import { CityMap } from "@/components/CityMap";
import { usePolling } from "@/hooks/usePolling";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";

export default function AuthorityMap() {
  const { t } = useLanguage();
  const { data } = usePolling(async () => (await api.get("/authority/command-center")).data, 4000);
  return (
    <DashboardLayout title={t("live_map", "Operational Map")} subtitle="Active alerts, incident locations and sensor coverage.">
      {!data ? <p className="text-neutral-400">{t("loading", "Loading…")}</p> : (
        <CityMap areas={data.map.areas} alerts={data.map.alerts} height={560} />
      )}
    </DashboardLayout>
  );
}
