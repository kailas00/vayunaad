import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { AlertCard } from "@/components/AlertCard";
import { usePolling } from "@/hooks/usePolling";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "active", fallback: "Active" },
  { key: "all", fallback: "All" },
  { key: "resolved", fallback: "Resolved" },
];

export default function AuthorityAlerts() {
  const { t } = useLanguage();
  const [tab, setTab] = useState("active");
  const { data } = usePolling(async () => (await api.get("/authority/alerts")).data, 4000);

  const alerts = (data || []).filter((a) =>
    tab === "all" ? true : tab === "resolved" ? a.status === "Resolved" : a.status !== "Resolved");

  return (
    <DashboardLayout title={t("alerts", "Alerts")} subtitle="Environmental alerts detected across the network.">
      <div className="flex gap-2 mb-6">
        {TABS.map((tb) => (
          <button key={tb.key} onClick={() => setTab(tb.key)}
            className={cn("px-4 py-2 rounded-full text-sm font-semibold transition-colors",
              tab === tb.key ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900" : "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700")}>
            {t(tb.key, tb.fallback)}
          </button>
        ))}
      </div>
      {!data ? <p className="text-neutral-400">{t("loading", "Loading…")}</p> : alerts.length === 0 ? (
        <div className="vn-card p-10 text-center text-neutral-400">{t("all_calm", "No active alerts.")}</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">{alerts.map((a) => <AlertCard key={a.id} alert={a} />)}</div>
      )}
    </DashboardLayout>
  );
}
