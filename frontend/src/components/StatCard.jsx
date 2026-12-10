import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

export function StatCard({ label, value, unit, sub, accent, icon: Icon, className }) {
  const { t } = useLanguage();
  const labelText = typeof label === "string" ? t(label, label) : label;
  const subText = typeof sub === "string" ? t(sub, sub) : sub;
  const valueText = typeof value === "string" ? t(value, value) : value;

  return (
    <div className={cn("vn-card p-5 md:p-6 flex flex-col justify-between", className)}>
      <div className="flex items-start justify-between">
        <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">{labelText}</p>
        {Icon && <Icon className="w-4 h-4 text-neutral-400" strokeWidth={1.6} />}
      </div>
      <div className="mt-4">
        <div className="flex items-baseline gap-1.5">
          <span className={cn("stat-num text-3xl md:text-4xl font-extrabold text-neutral-900 dark:text-white", accent)}>{valueText}</span>
          {unit && <span className="text-sm font-semibold text-neutral-400">{unit}</span>}
        </div>
        {sub && <div className="mt-1.5 text-sm text-neutral-500">{subText}</div>}
      </div>
    </div>
  );
}
