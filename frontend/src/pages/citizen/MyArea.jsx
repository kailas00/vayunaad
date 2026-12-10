import { DashboardLayout } from "@/components/DashboardLayout";
import { AreaOverview } from "@/components/AreaOverview";
import { StatusPill } from "@/components/StatusPill";
import { usePolling } from "@/hooks/usePolling";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";
import { s } from "@/lib/status";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Bell, MessageSquareWarning, MapPin, ArrowRight, Megaphone, ShieldCheck } from "lucide-react";

const STATUS_MAP = { Submitted: "grey", "Under Review": "yellow", "Action Taken": "yellow", Resolved: "green" };

export default function MyArea() {
  const { t } = useLanguage();
  const { data } = usePolling(async () => (await api.get("/citizen/dashboard")).data, 4000);

  return (
    <DashboardLayout title={t("my_area", "My Area")} subtitle={t("your_neighbourhood_condition", "Your neighbourhood's current environmental condition.")}>
      {!data ? <Loading t={t} /> : (
        <div className="space-y-8">
          {(() => {
            const handling = (data.alerts?.length || 0) > 0;
            return (
              <div className="grid md:grid-cols-2 gap-4">
                <Link to="/app/complaints" className="vn-card p-6 flex items-center gap-4 hover:shadow-md transition-shadow">
                  <span className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0" style={{ background: "var(--accent)" }}>
                    <Megaphone className="w-6 h-6" strokeWidth={1.7} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-neutral-900 dark:text-white">{t("report_noise_problem", "Report a Noise Problem")}</h3>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">{t("tell_authorities", "Tell authorities about noise or air pollution near you.")}</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-neutral-300 ml-auto shrink-0" />
                </Link>
                <div className="vn-card p-6 flex items-center gap-4">
                  <span className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shrink-0", handling ? "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300" : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300")}>
                    <ShieldCheck className="w-6 h-6" strokeWidth={1.7} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-neutral-900 dark:text-white">{handling ? t("authorities_notified", "Authorities notified") : t("all_calm", "All calm right now")}</h3>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">{handling
                      ? t("sensors_detected_high_noise", "Sensors detected high noise near you — an alert is with the authorities.")
                      : t("no_unusual_noise", "No unusual noise around your saved areas.")}</p>
                  </div>
                </div>
              </div>
            );
          })()}

          <AreaOverview overview={data.primary} />

          <div className="grid lg:grid-cols-3 gap-6">
            {/* saved areas */}
            <div className="vn-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-neutral-900 dark:text-white flex items-center gap-2"><MapPin className="w-4 h-4 text-neutral-400" /> {t("saved_areas", "Saved Areas")}</h3>
                <Link to="/app/explore" className="text-xs font-semibold text-sky-600 dark:text-sky-400">{t("add", "Add")}</Link>
              </div>
              <div className="space-y-2">
                {data.saved_areas.map((a) => (
                  <Link key={a.id} to={`/app/explore?area=${a.id}`}
                    className="flex items-center justify-between py-2 px-2 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors">
                    <span className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-200">
                      <span className={cn("w-2 h-2 rounded-full", s(a.status).dot)} /> {t(a.name, a.name)}
                    </span>
                    <StatusPill status={a.status} />
                  </Link>
                ))}
              </div>
            </div>

            {/* alerts */}
            <div className="vn-card p-6">
              <h3 className="font-display font-semibold text-neutral-900 dark:text-white flex items-center gap-2 mb-4"><Bell className="w-4 h-4 text-neutral-400" /> {t("recent_alerts", "Recent Alerts")}</h3>
              {data.alerts.length === 0 ? <p className="text-sm text-neutral-400">{t("no_recent_data", "No alerts near your saved areas.")}</p> : (
                <div className="space-y-3">
                  {data.alerts.map((al) => (
                    <div key={al.id} className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/50 p-3">
                      <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 uppercase tracking-wide">{t("alerts", "Environmental Alert")}</p>
                      <p className="text-sm text-neutral-700 dark:text-neutral-200 mt-1">{t(al.message, al.message)}</p>
                      <p className="text-xs text-neutral-400 mt-1">{t(al.time, al.time)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* complaints */}
            <div className="vn-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-neutral-900 dark:text-white flex items-center gap-2"><MessageSquareWarning className="w-4 h-4 text-neutral-400" /> {t("my_complaints", "My Complaints")}</h3>
                <Link to="/app/complaints" className="text-xs font-semibold text-sky-600 dark:text-sky-400 flex items-center gap-0.5">{t("all", "All")} <ArrowRight className="w-3 h-3" /></Link>
              </div>
              {data.complaints.length === 0 ? <p className="text-sm text-neutral-400">{t("no_recent_data", "No complaints yet.")}</p> : (
                <div className="space-y-2">
                  {data.complaints.slice(0, 4).map((c) => (
                    <div key={c.id} className="flex items-center justify-between py-1.5">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200 truncate">{t(c.category, c.category)}</p>
                        <p className="text-xs text-neutral-400">{c.complaint_number}</p>
                      </div>
                      <StatusPill status={STATUS_MAP[c.status]} label={c.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

function Loading({ t }) {
  return <div className="h-64 flex items-center justify-center text-neutral-400">{t ? t("loading", "Loading…") : "Loading…"}</div>;
}
