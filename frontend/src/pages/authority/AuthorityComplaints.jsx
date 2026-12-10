import { DashboardLayout } from "@/components/DashboardLayout";
import { usePolling } from "@/hooks/usePolling";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/StatusPill";
import { Radio, ArrowRight } from "lucide-react";
import { toast } from "sonner";

const STATUS_MAP = { Submitted: "grey", "Under Review": "yellow", "Action Taken": "yellow", Resolved: "green" };

export default function AuthorityComplaints() {
  const { t } = useLanguage();
  const { data, refetch } = usePolling(async () => (await api.get("/authority/complaints")).data, 5000);

  const advance = async (id) => {
    const { data } = await api.post(`/authority/complaints/${id}/advance`);
    toast.success(`Complaint moved to ${data.status}`);
    refetch();
  };

  return (
    <DashboardLayout title={t("complaints", "Complaints Requiring Attention")} subtitle="Citizen reports with supporting monitoring information.">
      {!data ? <p className="text-neutral-400">{t("loading", "Loading…")}</p> : (
        <div className="space-y-4">
          {data.map((c) => (
            <div key={c.id} className="vn-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-bold text-neutral-900 dark:text-white">{t(c.category, c.category)}</h3>
                    <StatusPill status={STATUS_MAP[c.status]} label={c.status} />
                  </div>
                  <p className="text-xs text-neutral-400 mt-0.5">{c.complaint_number} · {t(c.location, c.location)} · {c.time}</p>
                  {c.description && <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-2">{c.description}</p>}
                </div>
                {c.status !== "Resolved" && (
                  <Button onClick={() => advance(c.id)} className="rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:bg-neutral-800 gap-1.5 font-semibold">
                    {t("actions", "Advance")} <ArrowRight className="w-4 h-4" />
                  </Button>
                )}
              </div>
              {c.supporting && (
                <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/40 p-3.5">
                  <Radio className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-sky-700 dark:text-sky-300 uppercase tracking-wide">{t("corroborating_sensors", "Supporting Monitoring Information")}</p>
                    <p className="text-sm text-neutral-700 dark:text-neutral-300 mt-0.5">{c.supporting}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
