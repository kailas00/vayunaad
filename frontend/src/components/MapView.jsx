import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CityMap } from "@/components/CityMap";
import { StatusPill } from "@/components/StatusPill";
import { InfoTip } from "@/components/InfoTip";
import { usePolling } from "@/hooks/usePolling";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";
import { s } from "@/lib/status";
import { EXPLAIN, STATUS_HELP } from "@/lib/explain";
import { cn } from "@/lib/utils";
import { Search, Volume2, Wind, Bell, MapPin, Sparkles } from "lucide-react";

export function MapView({ linkBase = "/explore" }) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState("noise");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [focus, setFocus] = useState(null);
  const [openSug, setOpenSug] = useState(false);
  const { data } = usePolling(async () => (await api.get("/public/map")).data, 4000);

  const filters = [
    { key: "noise", label: t("noise", "Noise"), icon: Volume2 },
    { key: "pm", label: t("air_pm25", "Air (PM2.5)"), icon: Wind },
    { key: "alerts", label: t("alerts", "Alerts"), icon: Bell },
  ];

  const areas = useMemo(() => (data?.areas || []).map((a) => ({
    ...a, status: filter === "noise" ? a.noise_status : filter === "pm" ? a.pm_status : a.status,
  })), [data, filter]);

  const suggestions = useMemo(() => {
    if (!query) return [];
    const q = query.toLowerCase();
    const areaHits = (data?.areas || []).filter((a) => a.name.toLowerCase().includes(q) || t(a.name).toLowerCase().includes(q))
      .map((a) => ({ type: "area", id: a.id, label: t(a.name, a.name), x: a.x, y: a.y }));
    const sensorHits = (data?.sensors || []).filter((sn) => sn.code.toLowerCase().includes(q))
      .slice(0, 4).map((sn) => ({ type: "sensor", id: sn.code, label: `${sn.code} (${t("sensors", "sensor")})`, area_id: sn.area_id, x: sn.x, y: sn.y }));
    return [...areaHits, ...sensorHits].slice(0, 6);
  }, [query, data, t]);

  const pick = (sug) => {
    const areaId = sug.type === "area" ? sug.id : sug.area_id;
    const area = (data?.areas || []).find((a) => a.id === areaId);
    if (area) setSelected({ ...area, status: filter === "noise" ? area.noise_status : filter === "pm" ? area.pm_status : area.status });
    setFocus({ x: sug.x, y: sug.y });
    setQuery(""); setOpenSug(false);
  };

  const selectArea = (a) => { setSelected(a); setFocus({ x: a.x, y: a.y }); };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 z-10" />
            <input value={query}
              onChange={(e) => { setQuery(e.target.value); setOpenSug(true); }}
              onFocus={() => setOpenSug(true)}
              onBlur={() => setTimeout(() => setOpenSug(false), 150)}
              placeholder={t("search", "Search an area or sensor…")}
              className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900/10 text-neutral-900 dark:text-white" />
            {openSug && suggestions.length > 0 && (
              <div className="absolute z-[600] mt-2 left-0 right-0 bg-white dark:bg-neutral-800 rounded-2xl border border-neutral-100 dark:border-neutral-700 vn-shadow-lg overflow-hidden">
                {suggestions.map((sug) => (
                  <button key={`${sug.type}-${sug.id}`} onClick={() => pick(sug)}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors">
                    <MapPin className="w-4 h-4 text-neutral-400 shrink-0" />
                    <span className="text-neutral-800 dark:text-neutral-200">{sug.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex gap-2">
            {filters.map((f) => (
              <button key={f.key} onClick={() => setFilter(f.key)}
                className={cn("inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold transition-colors whitespace-nowrap",
                  filter === f.key ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900" : "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700")}>
                <f.icon className="w-4 h-4" strokeWidth={1.8} /> {f.label}
              </button>
            ))}
          </div>
        </div>
        {data?.insight && (
          <div className="flex items-center gap-2.5 rounded-2xl p-3.5 border-l-4 vn-card" style={{ borderLeftColor: "var(--accent)" }}>
            <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0" style={{ background: "var(--accent)" }}><Sparkles className="w-4 h-4" /></span>
            <p className="text-sm"><span className="font-semibold" style={{ color: "var(--accent)" }}>{t("ai_insights", "AI Insight")}:</span> <span className="text-neutral-700 dark:text-neutral-300">{data.insight}</span></p>
          </div>
        )}
        <CityMap areas={filter === "alerts" ? (data?.areas || []) : areas} sensors={data?.sensors || []}
          alerts={filter === "alerts" ? (data?.alerts || []) : []}
          selectedId={selected?.id} onSelect={selectArea} focus={focus} height={520} />
      </div>

      {/* side info panel */}
      <div className="space-y-4">
        {selected ? (
          <div className="vn-card p-6 vn-fade-up">
            <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">{t("location", "You selected")}</p>
            <h3 className="font-display text-2xl font-bold text-neutral-900 dark:text-white mt-0.5">{t(selected.name, selected.name)}</h3>
            <div className="mt-1"><StatusPill status={selected.status} /></div>

            <div className="mt-6 space-y-5">
              <BigMetric icon={Volume2} label={t("noise", "Noise")} tip={EXPLAIN.noise} value={selected.noise} unit="dB" status={selected.noise_status} />
              <BigMetric icon={Wind} label={t("air_pm25", "Air (PM2.5)")} tip={EXPLAIN.pm25} value={selected.pm25} unit="µg/m³" status={selected.pm_status} />
            </div>

            <div className="mt-5 rounded-2xl bg-neutral-50 dark:bg-neutral-800 p-3.5 text-sm text-neutral-600 dark:text-neutral-300">
              {STATUS_HELP[selected.status]}
            </div>

            <div className="flex items-center justify-between mt-4 text-sm">
              <span className="text-neutral-500">{t("recent_alerts", "Recent alerts")}</span>
              <span className="font-semibold text-neutral-900 dark:text-white">{selected.recent_alerts ?? 0} {t("this_week", "this week")}</span>
            </div>

            <Link to={`${linkBase}?area=${selected.id}`}
              className="mt-5 block text-center w-full py-3 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-sm font-semibold hover:bg-neutral-800 transition-colors">
              {t("details", "See full details")}
            </Link>
          </div>
        ) : (
          <div className="vn-card p-6">
            <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-2">{t("check_area", "Tap a place on the map")}</h3>
            <p className="text-sm text-neutral-500">{t("hero_sub", "Each coloured dot is a monitored area. Tap one to see how loud and how clean the air is there right now.")}</p>
          </div>
        )}

        <div className="vn-card p-6">
          <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-3">{t("all", "All areas")}</h3>
          <div className="space-y-1">
            {areas.map((a) => (
              <button key={a.id} onClick={() => selectArea(a)}
                className="w-full flex items-center justify-between py-2 px-2 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors">
                <span className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-200">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: s(a.status).hex }} /> {t(a.name, a.name)}
                </span>
                <StatusPill status={a.status} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BigMetric({ icon: Icon, label, tip, value, unit, status }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-neutral-500">
        <Icon className="w-4 h-4" strokeWidth={1.8} />
        <span className="text-sm font-semibold">{label}</span>
        <InfoTip label={label} text={tip} />
      </div>
      <div className="flex items-baseline gap-1.5 mt-1">
        <span className="stat-num text-4xl font-extrabold text-neutral-900 dark:text-white">{value}</span>
        <span className="text-sm font-semibold text-neutral-400">{unit}</span>
        <span className="ml-auto"><StatusPill status={status} /></span>
      </div>
    </div>
  );
}
