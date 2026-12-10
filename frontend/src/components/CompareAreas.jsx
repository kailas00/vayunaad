import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { Scale, CheckCircle2 } from "lucide-react";

export function CompareAreas() {
  const { t } = useLanguage();
  const [areas, setAreas] = useState([]);
  const [picked, setPicked] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get("/public/areas").then((r) => setAreas(r.data.areas)); }, []);

  const toggle = (id) => {
    setResult(null);
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 3 ? p : [...p, id]));
  };

  const run = async () => {
    setLoading(true);
    const { data } = await api.get(`/public/compare?areas=${picked.join(",")}`);
    setResult(data);
    setLoading(false);
  };

  return (
    <div className="vn-card p-6 md:p-8">
      <h3 className="font-display text-xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
        <Scale className="w-5 h-5 text-neutral-400" /> {t("check_area", "Find a Better Area")}
      </h3>
      <p className="text-sm text-neutral-500 mt-1 mb-5">
        {t("hero_sub", "Pick up to three areas to compare noise, nighttime noise, PM2.5 and recurring events.")}
      </p>

      <div className="flex flex-wrap gap-2 mb-5">
        {areas.map((a) => (
          <button key={a.id} onClick={() => toggle(a.id)}
            className={cn("px-4 py-2 rounded-full text-sm font-semibold transition-colors",
              picked.includes(a.id) ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900" : "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700")}>
            {t(a.name, a.name)}
          </button>
        ))}
      </div>

      <Button disabled={picked.length < 2 || loading} onClick={run}
        className="rounded-full bg-neutral-900 hover:bg-neutral-800 text-white font-semibold">
        {loading ? t("loading", "Comparing…") : t("actions", "Compare Areas")}
      </Button>

      {result && (
        <div className="mt-6 vn-fade-up">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-neutral-400 uppercase tracking-wider">
                  <th className="py-2">{t("location", "Area")}</th>
                  <th>{t("noise", "Noise")}</th>
                  <th>{t("noise", "Night Noise")}</th>
                  <th>{t("air_pm25", "PM2.5")}</th>
                  <th>{t("status", "Recurring")}</th>
                </tr>
              </thead>
              <tbody>
                {result.areas.map((r) => (
                  <tr key={r.id} className="border-t border-neutral-100 dark:border-neutral-800">
                    <td className="py-3 font-medium text-neutral-800 dark:text-neutral-200">{t(r.name, r.name)}</td>
                    <td>{r.noise} dB</td><td>{r.night_noise} dB</td><td>{r.pm25} µg/m³</td><td>{t(r.recurring, r.recurring)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {result.verdict && (
            <div className="mt-4 flex items-start gap-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/50 p-4">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-sm text-emerald-800 dark:text-emerald-300">{result.verdict}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
