import { s } from "@/lib/status";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

const STATUS_KEYS = {
  green: "normal",
  yellow: "elevated",
  red: "attention_required",
  grey: "no_recent_data",
  normal: "normal",
  elevated: "elevated",
  attention: "attention_required",
  submitted: "submitted",
  "under review": "under_review",
  "action taken": "action_taken",
  resolved: "resolved",
  online: "online",
  offline: "offline",
};

export function StatusPill({ status, label, className }) {
  const { t } = useLanguage();
  const st = s(status);
  const key = STATUS_KEYS[String(label || status || "").toLowerCase()] || null;
  const translatedLabel = key ? t(key, label || st.label) : (label || st.label);

  return (
    <span
      className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border", st.bg, st.text, st.border, className)}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full", st.dot)} />
      {translatedLabel}
    </span>
  );
}
