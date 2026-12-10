import { useParams, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { CityMap } from "@/components/CityMap";
import { usePolling } from "@/hooks/usePolling";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { PRIORITY } from "@/lib/status";
import { cn } from "@/lib/utils";
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell, LabelList } from "recharts";
import { CheckCircle2, Radio, Sparkles } from "lucide-react";
import { toast } from "sonner";

const WORKFLOW_KEYS = [
  { key: "detected", fallback: "Detected" },
  { key: "acknowledge", fallback: "Acknowledged" },
  { key: "under_verification", fallback: "Under Verification" },
  { key: "action_taken", fallback: "Action Taken" },
  { key: "resolved", fallback: "Resolved" },
];

const ACTIONS = [
  { key: "acknowledge", labelKey: "acknowledge", fallback: "Acknowledge" },
  { key: "dispatch", labelKey: "dispatch", fallback: "Dispatch Patrol" },
  { key: "notify", labelKey: "notify", fallback: "Notify Area" },
  { key: "record_action", labelKey: "record_action", fallback: "Record Action" },
  { key: "close", labelKey: "resolve", fallback: "Close / Resolve" },
];

export default function AlertDetail() {
  const { id } = useParams();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { data: a, refetch } = usePolling(async () => (await api.get(`/authority/alerts/${id}`)).data, 5000, [id]);

  const doAction = async (action) => {
    const { data } = await api.post(`/authority/alerts/${id}/action`, { action });
    toast.success(`Status: ${data.status}`);
    refetch();
  };

  if (!a) return <DashboardLayout title="Alert"><p className="text-neutral-400">{t("loading", "Loading…")}</p></DashboardLayout>;
  const p = PRIORITY[a.priority] || PRIORITY.low;
  const stage = ["Detected", "Acknowledged", "Under Verification", "Action Taken", "Resolved"].indexOf(a.status);
  const beforeAfter = a.after_db != null ? [{ name: t("before", "Before"), v: a.before_db, fill: "#f43f5e" }, { name: t("after", "After"), v: a.after_db, fill: "#10b981" }] : null;

  return (
    <DashboardLayout title={`${t("alerts", "Alert")} · ${a.area_name}`}>
      <button onClick={() => navigate(-1)} className="mb-5 text-sm font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
        ← {t("back", "Back to alerts")}
      </button>

      {/* workflow */}
      <div className="vn-card p-5 mb-6 overflow-x-auto">
        <div className="flex items-center min-w-[560px]">
          {WORKFLOW_KEYS.map((st, i) => (
            <div key={st.key} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <span className={cn("w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold",
                  i <= stage ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900" : "bg-neutral-100 dark:bg-neutral-800 text-neutral-400")}>
                  {i < stage ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                </span>
                <span className={cn("text-[10px] mt-1.5 font-medium text-center w-20", i <= stage ? "text-neutral-700 dark:text-neutral-200" : "text-neutral-400")}>
                  {t(st.key, st.fallback)}
                </span>
              </div>
              {i < WORKFLOW_KEYS.length - 1 && <div className={cn("h-0.5 flex-1 mx-1 -mt-4", i < stage ? "bg-neutral-900 dark:bg-white" : "bg-neutral-100 dark:bg-neutral-800")} />}
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* map */}
        <div>
          <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-3">{t("location", "Location")}</h3>
          <CityMap areas={[{ id: a.area_id, name: a.area_name, x: a.area_pos.x, y: a.area_pos.y, status: a.priority === "high" ? "red" : "yellow", type: "" }]}
            alerts={[{ x: a.area_pos.x, y: a.area_pos.y, priority: a.priority }]} showSensors={false} height={300} />
        </div>

        {/* event details */}
        <div className="vn-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-neutral-900 dark:text-white">{t("details", "Event Details")}</h3>
            <span className={cn("px-3 py-1 rounded-full text-xs font-bold", p.bg, p.text)}>{t(a.priority, p.label)}</span>
          </div>
          <dl className="space-y-2.5 text-sm">
            {[
              ["LAeq", `${a.noise_level} dB(A)`],
              [t("threshold", "Configured threshold"), "45 dB(A)"],
              [t("time", "Duration"), `${a.duration_min} minutes`],
              [t("zones", "Zone"), a.zone],
              [t("category", "Probable source"), `${a.probable_source} (${a.confidence}%)`],
              [t("time", "Time"), a.time],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between"><dt className="text-neutral-500">{k}</dt><dd className="font-semibold text-neutral-900 dark:text-neutral-100 text-right">{v}</dd></div>
            ))}
          </dl>
          <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">{t("corroborating_sensors", "Corroborating sensors")}</p>
            <div className="flex flex-wrap gap-2">
              {a.nearby_sensors.map((sn) => (
                <span key={sn.code} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  <Radio className="w-3 h-3" /> {sn.code} · {sn.noise} dB
                </span>
              ))}
            </div>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-3">{a.corroborating} nearby sensors detected a similar event.</p>
          </div>
        </div>
      </div>

      {/* why prioritised */}
      <div className="vn-card p-6 mt-6">
        <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-3">{t("ai_priority", "Why this alert was prioritised")}</h3>
        <div className="flex flex-wrap gap-2">
          {a.reasons.map((r) => (
            <span key={r} className="px-3 py-1.5 rounded-full bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 text-xs font-semibold">{r}</span>
          ))}
        </div>
      </div>

      {/* before/after */}
      {beforeAfter && (
        <div className="vn-card p-6 mt-6">
          <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-1">{t("before_after", "Intervention Result")}</h3>
          <p className="text-xs text-neutral-400 mb-4">Measured noise before and after the recorded action.</p>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={beforeAfter}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#737373" }} />
                <Bar dataKey="v" radius={[12, 12, 12, 12]} barSize={70}>
                  <LabelList dataKey="v" position="top" formatter={(v) => `${v} dB`} style={{ fontWeight: 700, fill: "#171717" }} />
                  {beforeAfter.map((e, i) => <Cell key={i} fill={e.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* AI analysis */}
      <div className="vn-card p-6 mt-6 border-l-4" style={{ borderLeftColor: "var(--accent)" }}>
        <div className="flex items-center gap-2 mb-4">
          <span className="w-8 h-8 rounded-xl flex items-center justify-center text-white" style={{ background: "var(--accent)" }}><Sparkles className="w-4 h-4" /></span>
          <h3 className="font-display font-bold text-neutral-900 dark:text-white">{t("ai_analysis", "AI Analysis")}</h3>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-neutral-50 dark:bg-neutral-800 p-4">
            <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">{t("ai_detected", "Detected source")}</p>
            <p className="font-bold text-neutral-900 dark:text-white mt-1">{a.ai?.noise_type}</p>
            <p className="text-sm text-neutral-500">{a.ai?.confidence}% {t("confidence", "confidence")}</p>
          </div>
          <div className="rounded-2xl bg-neutral-50 dark:bg-neutral-800 p-4">
            <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Rule engine</p>
            <p className="font-bold text-neutral-900 dark:text-white mt-1">{a.ai?.compliance}</p>
            <p className="text-sm text-neutral-500">{t("threshold", "Threshold")} {a.ai?.threshold} dB</p>
          </div>
          <div className="rounded-2xl bg-neutral-50 dark:bg-neutral-800 p-4">
            <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Genuine vs false alarm</p>
            <div className="mt-2 h-2 rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${a.ai?.genuine_prob}%` }} />
            </div>
            <p className="text-sm text-neutral-500 mt-1.5">{a.ai?.genuine_prob}% genuine · {a.ai?.false_alarm_prob}% false alarm</p>
          </div>
        </div>
      </div>

      {/* actions */}
      <div className="vn-card p-6 mt-6">
        <h3 className="font-display font-semibold text-neutral-900 dark:text-white mb-4">{t("actions", "Actions")}</h3>
        <div className="flex flex-wrap gap-3">
          {ACTIONS.map((act) => (
            <Button key={act.key} onClick={() => doAction(act.key)}
              variant={act.key === "close" ? "default" : "outline"}
              className={cn("rounded-full", act.key === "close" ? "bg-neutral-900 hover:bg-neutral-800 text-white" : "border-neutral-200")}>
              {t(act.labelKey, act.fallback)}
            </Button>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
