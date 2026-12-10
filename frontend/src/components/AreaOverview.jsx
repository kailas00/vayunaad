import { useState } from "react";
import { StatusPill } from "@/components/StatusPill";
import { StatCard } from "@/components/StatCard";
import { TrendChart } from "@/components/TrendChart";
import { EnvironmentalPulse } from "@/components/EnvironmentalPulse";
import { InfoTip } from "@/components/InfoTip";
import { EXPLAIN } from "@/lib/explain";
import { Volume2, Wind, Bell, Radio, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

const SEV_DOT = { red: "bg-rose-500", yellow: "bg-amber-500", green: "bg-emerald-500", high: "bg-rose-500", medium: "bg-amber-500" };

export function AreaOverview({ overview, technical = false }) {
  const { t } = useLanguage();
  const [showTech, setShowTech] = useState(technical);
  if (!overview) return null;
  const a = overview.area;
  const d = overview.details;

  return (
    <div className="space-y-6">
      {/* header */}
      <div className="vn-card p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
              {t("current_conditions", "Current Conditions")}
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-neutral-900 dark:text-white mt-1">
              {t(a.name, a.name)}
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 capitalize">
              {t("telemetry_subtitle", "The air and noise around this area right now")} · {t("updated", "Updated")} {t(a.updated, a.updated)}
            </p>
          </div>
          <StatusPill status={a.status} className="text-sm px-4 py-1.5" />
        </div>
        <div className="mt-6">
          <EnvironmentalPulse status={a.status} height={96} />
        </div>
      </div>

      {overview.ai && (overview.ai.pattern || overview.ai.unusual) && (
        <div className="vn-card p-4 flex items-start gap-3 border-l-4" style={{ borderLeftColor: "var(--accent)" }}>
          <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 text-[11px] font-bold" style={{ background: "var(--accent)" }}>AI</span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide" style={{ color: "var(--accent)" }}>
              {t("ai_insights", "AI Insight")}
            </p>
            <p className="text-sm text-neutral-700 dark:text-neutral-300">{overview.ai.pattern || "Unusual noise activity detected in this area."}</p>
          </div>
        </div>
      )}

      {/* key metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={<span className="inline-flex items-center gap-1">{t("noise", "Noise")} <InfoTip label="Noise (dB)" text={EXPLAIN.noise} /></span>} value={a.noise} unit="dB(A)" icon={Volume2}
          sub={<StatusPill status={a.noise_status} />} />
        <StatCard label={<span className="inline-flex items-center gap-1">{t("air_pm25", "Air (PM2.5)")} <InfoTip label="PM2.5" text={EXPLAIN.pm25} /></span>} value={a.pm25} unit="µg/m³" icon={Wind}
          sub={<StatusPill status={a.pm_status} />} />
        <StatCard label={t("recent_alerts", "Recent Alerts")} value={a.recent_alerts ?? 0} icon={Bell} sub={t("this_week", "this week")} />
        <StatCard label={t("sensors", "Sensors")} value={overview.monitoring === "Monitoring available" ? t("online", "Active") : t("none", "None")}
          icon={Radio} sub={overview.monitoring === "Monitoring available" ? t("normal", "Working normally") : t("no_recent_data", "No recent data")} />
      </div>

      {/* trends */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="vn-card p-6">
          <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-1">{t("noise", "Noise")} {t("trend", "Trend")}</h3>
          <p className="text-xs text-neutral-400 mb-3">{t("last_12_hours", "Last 12 hours")} · dB(A)</p>
          <TrendChart data={overview.trend} dataKey="noise" color="#6366f1" unit="dB" />
        </div>
        <div className="vn-card p-6">
          <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-1">{t("air_pm25", "PM2.5")} {t("trend", "Trend")}</h3>
          <p className="text-xs text-neutral-400 mb-3">{t("last_12_hours", "Last 12 hours")} · µg/m³</p>
          <TrendChart data={overview.trend} dataKey="pm25" color="#38bdf8" unit="µg/m³" />
        </div>
      </div>

      {/* recent events */}
      <div className="vn-card p-6">
        <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-4">{t("recent_alerts", "Recent Environmental Events")}</h3>
        {overview.events.length === 0 ? (
          <p className="text-sm text-neutral-400">{t("all_calm", "No recent events. Conditions have been normal.")}</p>
        ) : (
          <div className="space-y-3">
            {overview.events.map((e) => (
              <div key={e.id} className="flex items-center gap-3 py-2 border-b border-neutral-50 dark:border-neutral-800 last:border-0">
                <span className={cn("w-2 h-2 rounded-full", SEV_DOT[e.severity] || "bg-neutral-300")} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">{t(e.type, e.type)}</p>
                  <p className="text-xs text-neutral-400 truncate">{t(e.description, e.description)}</p>
                </div>
                <span className="text-xs text-neutral-400 whitespace-nowrap">{t(e.time, e.time)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* progressive disclosure */}
      <div className="vn-card p-6">
        <button onClick={() => setShowTech((v) => !v)}
          className="w-full flex items-center justify-between text-left">
          <div>
            <h3 className="font-display font-semibold text-neutral-900 dark:text-white">{t("details", "More Monitoring Data")}</h3>
            <p className="text-xs text-neutral-400">{t("technical_details_desc", "Technical detail — LAeq, Lmax, sensor telemetry")}</p>
          </div>
          <ChevronDown className={cn("w-5 h-5 text-neutral-400 transition-transform", showTech && "rotate-180")} />
        </button>
        {showTech && (
          <div className="mt-5 space-y-5 vn-fade-up">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[["LAeq", `${d.laeq} dB`], ["Lmax", `${d.lmax} dB`], ["L10", `${d.l10} dB`], ["L90", `${d.l90} dB`],
                ["PM10", `${d.pm10} µg/m³`], [t("sensors", "Sensors"), `${d.sensors_online}/${d.sensor_count} ${t("online", "online")}`]].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-neutral-50 dark:bg-neutral-800 p-4">
                  <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">{k}</p>
                  <p className="text-lg font-bold text-neutral-900 dark:text-white stat-num mt-1">{v}</p>
                </div>
              ))}
            </div>
            <div>
              <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">{t("sensors", "Sensors in this area")}</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {overview.sensors.map((sn) => (
                  <div key={sn.code} className="flex items-center justify-between rounded-xl border border-neutral-100 dark:border-neutral-800 px-3 py-2">
                    <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">{sn.code}</span>
                    <span className="flex items-center gap-2 text-xs">
                      {sn.status === "offline" ? <span className="text-neutral-400">{t("offline", "Sensor Offline")}</span>
                        : <><span className="font-semibold text-neutral-800 dark:text-neutral-200">{sn.noise} dB</span><span className="text-neutral-400">· {t(sn.last_update, sn.last_update)}</span></>}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
