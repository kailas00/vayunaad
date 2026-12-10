import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  CheckCircle2, Hammer, Music, Car, Siren, Wind, WifiOff, Radio, MessageSquarePlus, Gavel, RotateCcw,
  Flame, Factory, Volume2,
} from "lucide-react";

export default function DemoControl() {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(null);

  const groups = [
    {
      title: t("baseline", "Baseline"),
      actions: [{ key: "normal", label: t("normal", "Normal Conditions"), icon: CheckCircle2, tone: "green" }],
    },
    {
      title: t("trigger_events", "Trigger Events"),
      actions: [
        { key: "construction", label: t("night_construction", "Night Construction"), icon: Hammer },
        { key: "night_music", label: t("loud_music", "Loud Music"), icon: Music },
        { key: "traffic", label: t("traffic_horn", "Traffic / Horn"), icon: Car },
        { key: "firecracker", label: t("firecracker_disturbance", "Firecracker Disturbance"), icon: Flame },
        { key: "industrial", label: t("industrial_generator", "Industrial Generator"), icon: Factory },
        { key: "animals", label: t("animal_activity", "Animal / Bird Activity"), icon: Volume2 },
        { key: "siren", label: t("siren", "Siren"), icon: Siren },
        { key: "pm_spike", label: t("pm25_spike", "PM2.5 Spike"), icon: Wind },
        { key: "multi_sensor", label: t("multi_sensor_event", "Multi-Sensor Event"), icon: Radio },
      ],
    },
    {
      title: t("network_workflow", "Network & Workflow"),
      actions: [
        { key: "sensor_offline", label: t("sensor_offline", "Take Sensor Offline"), icon: WifiOff },
        { key: "generate_complaint", label: t("report_noise_problem", "Generate Citizen Complaint"), icon: MessageSquarePlus },
        { key: "authority_action", label: t("record_action", "Record Authority Action"), icon: Gavel },
      ],
    },
  ];

  const trigger = async (key) => {
    setBusy(key);
    try {
      const { data } = await api.post(`/admin/demo/${key}`);
      toast.success(data.message || "Done");
    } catch (e) {
      toast.error("Action failed");
    }
    setBusy(null);
  };

  return (
    <DashboardLayout title={t("scenario_controller", "Event Trigger Controller")} subtitle="Trigger live test scenarios, acoustic bursts, and particulate events for platform evaluation.">
      <div className="mb-6 rounded-2xl bg-neutral-900 text-white p-5 flex items-center justify-between flex-wrap gap-4">
        <div>
          <p className="font-display font-bold">Primary Scenario Target: Oak Residency</p>
          <p className="text-sm text-neutral-300">Trigger "Loud Music" to test the full detect → corroborate → alert → respond → improve workflow.</p>
        </div>
        <button onClick={() => trigger("reset")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-neutral-900 font-semibold hover:bg-neutral-100 transition-colors">
          <RotateCcw className="w-4 h-4" /> Reset System Baseline
        </button>
      </div>

      <div className="space-y-8">
        {groups.map((g) => (
          <div key={g.title}>
            <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">{g.title}</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {g.actions.map((a) => (
                <button key={a.key} disabled={busy === a.key} onClick={() => trigger(a.key)}
                  className={cn("vn-card p-5 flex items-center gap-3 text-left hover:shadow-md transition-shadow disabled:opacity-50",
                    a.tone === "green" && "ring-1 ring-emerald-100")}>
                  <span className={cn("w-11 h-11 rounded-2xl flex items-center justify-center shrink-0",
                    a.tone === "green" ? "bg-emerald-50 text-emerald-600" : "bg-neutral-900 text-white")}>
                    <a.icon className="w-5 h-5" strokeWidth={1.7} />
                  </span>
                  <span className="font-semibold text-neutral-900 dark:text-white">{a.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
