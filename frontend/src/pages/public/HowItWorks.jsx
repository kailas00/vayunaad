import { PublicLayout } from "@/components/PublicLayout";
import { useLanguage } from "@/context/LanguageContext";
import { Mic, Cpu, Activity, Users, ArrowDown } from "lucide-react";

export default function HowItWorks() {
  const { t } = useLanguage();

  const flow = [
    { icon: Mic, title: t("sensors", "VayuNaad Sensor"), text: t("monitor_desc", "Measures noise and PM2.5 locally at the edge.") },
    { icon: Cpu, title: t("understand", "Local Edge Processing"), text: t("understand_desc", "Audio is converted to environmental metrics on-device. No conversations are ever recorded or sent to the cloud.") },
    { icon: Activity, title: t("ai_insights", "Environmental Intelligence"), text: t("hero_sub", "Patterns, persistence and corroboration are analysed to detect real events.") },
    { icon: Users, title: t("respond", "Citizens + Authorities"), text: t("tell_authorities", "Clear information for citizens, actionable alerts for authorities.") },
  ];

  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto px-5 md:px-8 py-14">
        <h1 className="font-display text-4xl font-bold text-neutral-900 dark:text-white text-center">
          {t("how_it_works", "How VayuNaad Works")}
        </h1>
        <p className="text-neutral-500 text-center mt-3 mb-12">
          {t("where_air_meets_sound", "Air + Sound → Data. A simple pipeline from sensing to action.")}
        </p>

        <div className="space-y-4">
          {flow.map((f, i) => (
            <div key={f.title}>
              <div className="vn-card p-6 flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 flex items-center justify-center shrink-0">
                  <f.icon className="w-6 h-6" strokeWidth={1.7} />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-neutral-900 dark:text-white">{f.title}</h3>
                  <p className="text-neutral-600 dark:text-neutral-300 mt-1 leading-relaxed">{f.text}</p>
                </div>
              </div>
              {i < flow.length - 1 && <div className="flex justify-center py-1"><ArrowDown className="w-5 h-5 text-neutral-300" /></div>}
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4 mt-14">
          <div className="vn-card p-6">
            <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-3">
              {t("prototype_badge", "Current — Working Prototype")}
            </p>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Telemetry Engine → Realtime WebSocket / Database Stream → VayuNaad Platform. Continuous acoustic & particulate monitoring.
            </p>
          </div>
          <div className="vn-card p-6">
            <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-3">
              {t("network_workflow", "Future — Deployment")}
            </p>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Physical Sensors → IoT Network → VayuNaad Platform → Citizens + Authorities.
            </p>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
