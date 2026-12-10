import { usePolling } from "@/hooks/usePolling";
import api from "@/lib/api";
import { Sparkles, TriangleAlert, Flame, MapPin, Radar } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function AiInsights() {
  const { t } = useLanguage();
  const { data } = usePolling(async () => (await api.get("/ai/insights")).data, 5000);
  if (!data) return null;

  const stats = [
    { icon: TriangleAlert, label: t("potential_violations", "Potential violations"), value: data.active_violations },
    { icon: Flame, label: t("high_priority_incidents", "High-priority incidents"), value: data.high_priority },
    { icon: MapPin, label: t("noise_hotspots", "Noise hotspots"), value: data.hotspots?.length || 0 },
  ];

  return (
    <div className="vn-card p-6 border-l-4" style={{ borderLeftColor: "var(--accent)" }}>
      <div className="flex items-center gap-2 mb-4">
        <span className="w-8 h-8 rounded-xl flex items-center justify-center text-white" style={{ background: "var(--accent)" }}>
          <Sparkles className="w-4 h-4" />
        </span>
        <h3 className="font-display font-bold text-neutral-900 dark:text-white">{t("ai_insights", "AI Insights")}</h3>
        <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> {t("live_analysis", "Live analysis")}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-neutral-50 dark:bg-neutral-800 p-4">
            <s.icon className="w-4 h-4 text-neutral-400 mb-2" strokeWidth={1.8} />
            <p className="stat-num text-2xl font-extrabold text-neutral-900 dark:text-white">{s.value}</p>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {data.sources?.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Radar className="w-3.5 h-3.5" /> {t("noise_sources_detected", "Noise sources detected")}
          </p>
          <div className="flex flex-wrap gap-2">
            {data.sources.map((s) => (
              <span key={s.type} className="px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                {s.type} · {s.count}
              </span>
            ))}
          </div>
        </div>
      )}

      {data.unusual?.length > 0 && (
        <div className="mt-4 space-y-2">
          {data.unusual.map((u, i) => (
            <div key={i} className="flex items-start gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/50 p-3 text-sm text-amber-800 dark:text-amber-300">
              <TriangleAlert className="w-4 h-4 shrink-0 mt-0.5" /> {u}
            </div>
          ))}
        </div>
      )}
      {data.hotspots?.length > 0 && (
        <p className="mt-4 text-sm text-neutral-500">
          {t("noise_hotspots", "Repeated hotspots")}: <b className="text-neutral-800 dark:text-neutral-200">{data.hotspots.join(", ")}</b>
        </p>
      )}
    </div>
  );
}
