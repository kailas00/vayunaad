import { DashboardLayout } from "@/components/DashboardLayout";
import { StatCard } from "@/components/StatCard";
import { CityMap } from "@/components/CityMap";
import { AlertCard } from "@/components/AlertCard";
import { AiInsights } from "@/components/AiInsights";
import { usePolling } from "@/hooks/usePolling";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";
import { ShieldAlert, Flame, SearchCheck, MessageSquareWarning } from "lucide-react";

export default function CommandCenter() {
  const { t } = useLanguage();
  const { data } = usePolling(async () => (await api.get("/authority/command-center")).data, 4000);
  const k = data?.kpis;

  return (
    <DashboardLayout title={t("command_center", "Command Center")} subtitle="What needs your attention right now.">
      {!data ? <p className="text-neutral-400">{t("loading", "Loading…")}</p> : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label={t("alerts", "Active Alerts")} value={k.active_alerts} icon={ShieldAlert} />
            <StatCard label={t("critical", "High Priority")} value={k.high_priority} icon={Flame} accent="text-rose-600" />
            <StatCard label={t("under_verification", "Under Verification")} value={k.under_verification} icon={SearchCheck} />
            <StatCard label={t("complaints", "Unresolved Complaints")} value={k.unresolved_complaints} icon={MessageSquareWarning} />
          </div>

          <AiInsights />

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-display font-semibold text-neutral-900 dark:text-white">{t("ai_priority", "AI-Prioritised Alerts")}</h3>
              {data.alerts.length === 0 ? (
                <div className="vn-card p-10 text-center text-neutral-400">{t("all_calm", "No active alerts. All monitored areas are normal.")}</div>
              ) : data.alerts.map((a) => <AlertCard key={a.id} alert={a} />)}
            </div>
            <div>
              <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-4">{t("live_map", "Alert Map")}</h3>
              <CityMap areas={data.map.areas} alerts={data.map.alerts} showSensors={false} height={420} />
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
