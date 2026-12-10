import { useNavigate } from "react-router-dom";
import { PRIORITY } from "@/lib/status";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { MapPin, Clock, Volume2, Radio, ArrowRight, Sparkles } from "lucide-react";

const STATUS_STYLE = {
  Detected: "bg-rose-50 text-rose-700",
  Acknowledged: "bg-sky-50 text-sky-700",
  "Under Verification": "bg-amber-50 text-amber-700",
  "Action Taken": "bg-indigo-50 text-indigo-700",
  Resolved: "bg-emerald-50 text-emerald-700",
};

const AIP = {
  Critical: "bg-rose-600 text-white",
  High: "bg-rose-50 text-rose-700 border border-rose-200",
  Medium: "bg-amber-50 text-amber-700 border border-amber-200",
  Low: "bg-neutral-100 text-neutral-600",
};

export function AlertCard({ alert }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const ai = alert.ai || {};
  const aip = ai.priority_label || PRIORITY[alert.priority]?.label || "Low";

  return (
    <div className="vn-card p-5 md:p-6">
      <div className="flex items-center justify-between mb-3">
        <span className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold", AIP[aip])}>
          <Sparkles className="w-3 h-3" /> {t("ai_priority", "AI Priority")}: {t(aip, aip)}
        </span>
        <span className={cn("px-3 py-1 rounded-full text-xs font-semibold", STATUS_STYLE[alert.status] || "bg-neutral-100 text-neutral-600")}>
          {t(alert.status, alert.status)}
        </span>
      </div>

      <h3 className="font-display text-lg font-bold text-neutral-900 dark:text-white">{t(alert.area_name, alert.area_name)}</h3>

      {/* AI detected line */}
      <div className="mt-2 inline-flex items-center gap-2 text-sm">
        <span className="font-semibold text-neutral-900 dark:text-neutral-100">{t(ai.noise_type || alert.probable_source, ai.noise_type || alert.probable_source)}</span>
        <span className="px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          AI {ai.confidence ?? alert.confidence}%
        </span>
        {ai.compliance && (
          <span className={cn("px-2 py-0.5 rounded-full text-xs font-semibold",
            ai.compliance === "Potential Violation" ? "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300" : ai.compliance === "Warning" ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300" : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300")}>
            {t(ai.compliance, ai.compliance)}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 mt-3 text-sm">
        <Info icon={Clock} label={alert.time} />
        <Info icon={Volume2} label={`${alert.noise_level} dB(A)`} />
        <Info icon={Clock} label={`${alert.duration_min} min`} />
        <Info icon={MapPin} label={t(alert.zone, alert.zone)} />
        <Info icon={Radio} label={`${alert.corroborating} ${t("sensors", "sensors")}`} />
      </div>

      <button onClick={() => navigate(`/authority/alerts/${alert.id}`)}
        className="mt-4 inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-neutral-900 text-white text-sm font-semibold hover:bg-neutral-800 transition-colors">
        {t("details", "Open Alert")} <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

function Info({ icon: Icon, label }) {
  return (
    <span className="flex items-center gap-1.5 text-neutral-500 truncate">
      <Icon className="w-3.5 h-3.5 text-neutral-400 shrink-0" /> <span className="truncate">{label}</span>
    </span>
  );
}
