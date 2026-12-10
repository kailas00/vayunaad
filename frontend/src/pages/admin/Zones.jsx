import { DashboardLayout } from "@/components/DashboardLayout";
import { CityMap } from "@/components/CityMap";
import { StatusPill } from "@/components/StatusPill";
import { usePolling } from "@/hooks/usePolling";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";

export default function Zones() {
  const { t } = useLanguage();
  const { data } = usePolling(async () => (await api.get("/admin/zones")).data, 5000);

  return (
    <DashboardLayout title={t("zones", "Zone Management")} subtitle="Monitoring areas, zone types and configured thresholds.">
      {!data ? <p className="text-neutral-400">{t("loading", "Loading…")}</p> : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <CityMap areas={data} height={480} showSensors={false} />
          </div>
          <div className="space-y-3">
            {data.map((z) => (
              <div key={z.id} className="vn-card p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-neutral-900 dark:text-white">{t(z.name, z.name)}</h3>
                  <StatusPill status={z.status} />
                </div>
                <p className="text-xs text-neutral-400 capitalize mt-0.5">{t(z.type, z.type)} {t("zones", "zone")}</p>
                <div className="flex justify-between text-sm mt-3 text-neutral-600 dark:text-neutral-300">
                  <span>{t("sensors", "Sensors")}: <b className="text-neutral-900 dark:text-white">{z.sensor_count}</b></span>
                  <span>{t("threshold", "Noise threshold")}: <b className="text-neutral-900 dark:text-white">{z.noise_threshold} dB</b></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
