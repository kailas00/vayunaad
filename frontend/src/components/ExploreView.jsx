import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AreaOverview } from "@/components/AreaOverview";
import { usePolling } from "@/hooks/usePolling";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";
import { s } from "@/lib/status";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function ExploreView() {
  const { t } = useLanguage();
  const [params, setParams] = useSearchParams();
  const [areas, setAreas] = useState([]);
  const [query, setQuery] = useState("");
  const selectedId = params.get("area");

  useEffect(() => {
    api.get("/public/areas").then((r) => setAreas(r.data.areas));
  }, []);

  const { data: overview } = usePolling(
    async () => (selectedId ? (await api.get(`/public/areas/${selectedId}`)).data : null),
    4000,
    [selectedId]
  );

  const filtered = query ? areas.filter((a) => a.name.toLowerCase().includes(query.toLowerCase()) || t(a.name).toLowerCase().includes(query.toLowerCase())) : areas;

  if (!selectedId) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="relative mb-6">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search", "Type a neighbourhood name…")}
            className="w-full pl-14 pr-5 py-4 rounded-full bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-base focus:outline-none focus:ring-2 focus:ring-neutral-900/10 text-neutral-900 dark:text-white" />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {filtered.map((a) => (
            <button key={a.id} onClick={() => setParams({ area: a.id })}
              className="vn-card p-5 text-left hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-neutral-900 dark:text-white">{t(a.name, a.name)}</h3>
                <span className={cn("w-2.5 h-2.5 rounded-full", s(a.status).dot)} />
              </div>
              <p className="text-xs text-neutral-400 capitalize mt-0.5">{t(a.type, a.type)} {t("zones", "area")}</p>
              <div className="flex gap-4 mt-3 text-sm">
                <span className="text-neutral-500">{t("noise", "Noise")} <b className="text-neutral-800 dark:text-neutral-200">{a.noise}</b></span>
                <span className="text-neutral-500">{t("air_pm25", "PM2.5")} <b className="text-neutral-800 dark:text-neutral-200">{a.pm25}</b></span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <button onClick={() => setParams({})}
        className="mb-5 text-sm font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors">
        ← {t("search", "Search another area")}
      </button>
      <AreaOverview overview={overview} />
    </div>
  );
}
