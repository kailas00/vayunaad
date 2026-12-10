import { DashboardLayout } from "@/components/DashboardLayout";
import { StatCard } from "@/components/StatCard";
import { CityMap } from "@/components/CityMap";
import { usePolling } from "@/hooks/usePolling";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";
import { Radio, Wifi, WifiOff, Wrench, ShieldCheck } from "lucide-react";

export default function SystemHealth() {
  const { t } = useLanguage();
  const { data } = usePolling(async () => (await api.get("/admin/system-health")).data, 4000);
  const k = data?.kpis;

  return (
    <DashboardLayout title={t("system_health", "System Health")} subtitle="Is the VayuNaad monitoring network working correctly?">
      {!data ? <p className="text-neutral-400">{t("loading", "Loading…")}</p> : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard label={t("sensors", "Total Sensors")} value={k.total} icon={Radio} />
            <StatCard label={t("online", "Online")} value={k.online} icon={Wifi} accent="text-emerald-600" />
            <StatCard label={t("offline", "Offline")} value={k.offline} icon={WifiOff} accent={k.offline > 0 ? "text-rose-600" : ""} />
            <StatCard label={t("maintenance", "Calibration Due")} value={k.calibration_due} icon={Wrench} accent={k.calibration_due > 0 ? "text-amber-600" : ""} />
            <StatCard label={t("status", "Data Quality")} value={k.data_quality} icon={ShieldCheck} accent="text-emerald-600" />
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-4">{t("sensors", "Sensor Network Map")}</h3>
              <CityMap areas={data.map.areas} sensors={data.map.sensors} showSensors alwaysSensors height={440} />
            </div>
            <div>
              <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-4">{t("recent_alerts", "System Health Events")}</h3>
              <div className="vn-card p-5 space-y-3">
                {data.events.map((e) => (
                  <div key={e.id} className="py-2 border-b border-neutral-50 dark:border-neutral-800 last:border-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">{t(e.type, e.type)}</p>
                      <span className="text-xs text-neutral-400">{e.time}</span>
                    </div>
                    <p className="text-xs text-neutral-400">{t(e.area_name, e.area_name)} · {e.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
