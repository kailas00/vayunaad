import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { usePolling } from "@/hooks/usePolling";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { CheckCircle2, Plus, MessageSquareWarning, Sparkles } from "lucide-react";
import { toast } from "sonner";

const CATEGORIES = [
  "General Noise",
  "Loud Music / Speaker",
  "Construction Activity",
  "Traffic & Horns",
  "Emergency Siren",
  "Firecrackers",
  "Industrial / Generator",
  "Air Pollution",
  "Other Disturbance",
];

const STAGE_KEYS = [
  { key: "submitted", fallback: "Submitted" },
  { key: "under_review", fallback: "Under Review" },
  { key: "action_taken", fallback: "Action Taken" },
  { key: "resolved", fallback: "Resolved" },
];

export default function Complaints() {
  const { t } = useLanguage();
  const { data, refetch } = usePolling(async () => (await api.get("/citizen/complaints")).data, 5000);
  const [areas, setAreas] = useState([]);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(null);
  const [form, setForm] = useState({ category: "General Noise", area_id: "", description: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { api.get("/public/areas").then((r) => setAreas(r.data.areas)); }, []);

  const submit = async () => {
    if (!form.area_id) { toast.error("Please select a location"); return; }
    setSubmitting(true);
    const area = areas.find((a) => a.id === form.area_id);
    const { data: res } = await api.post("/complaints", { ...form, location: area?.name || "Unknown" });
    setSubmitting(false);
    setOpen(false);
    setDone(res);
    setForm({ category: "General Noise", area_id: "", description: "" });
    refetch();
  };

  return (
    <DashboardLayout title={t("complaints", "Complaints")} subtitle={t("report_an_environmental_problem_subtitle", "Report an environmental problem and follow its progress.")}>
      <div className="flex justify-end mb-6">
        <Button onClick={() => setOpen(true)} className="rounded-full bg-neutral-900 hover:bg-neutral-800 text-white gap-2">
          <Plus className="w-4 h-4" /> {t("report_noise_problem", "Report an Environmental Problem")}
        </Button>
      </div>

      {!data ? <p className="text-neutral-400">{t("loading", "Loading…")}</p> : data.length === 0 ? (
        <div className="vn-card p-12 text-center">
          <MessageSquareWarning className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
          <p className="text-neutral-500">{t("no_recent_data", "You haven't reported any problems yet.")}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.map((c) => {
            const stage = ["Submitted", "Under Review", "Action Taken", "Resolved"].indexOf(c.status);
            return (
              <div key={c.id} className="vn-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <div>
                    <h3 className="font-display font-bold text-neutral-900 dark:text-white">{t(c.category, c.category)}</h3>
                    <p className="text-xs text-neutral-400">{c.complaint_number} · {t(c.location, c.location)} · {t(c.time, c.time)}</p>
                  </div>
                  <span className="text-xs font-semibold text-neutral-500">{t(c.status?.toLowerCase().replace(/\s+/g, "_"), c.status)}</span>
                </div>
                {/* timeline */}
                <div className="flex items-center">
                  {STAGE_KEYS.map((st, i) => (
                    <div key={st.key} className="flex items-center flex-1 last:flex-none">
                      <div className="flex flex-col items-center">
                        <span className={cn("w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold",
                          i <= stage ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900" : "bg-neutral-100 dark:bg-neutral-800 text-neutral-400")}>
                          {i < stage ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                        </span>
                        <span className={cn("text-[10px] mt-1.5 font-medium text-center w-16", i <= stage ? "text-neutral-700 dark:text-neutral-200" : "text-neutral-400")}>
                          {t(st.key, st.fallback)}
                        </span>
                      </div>
                      {i < STAGE_KEYS.length - 1 && <div className={cn("h-0.5 flex-1 mx-1 -mt-4", i < stage ? "bg-neutral-900 dark:bg-white" : "bg-neutral-100 dark:bg-neutral-800")} />}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* submit dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-3xl bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white">
          <DialogHeader><DialogTitle className="font-display">{t("report_noise_problem", "Report an Environmental Problem")}</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label className="dark:text-neutral-300">{t("category", "Problem Category")}</Label>
              <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                <SelectTrigger className="mt-1.5 rounded-xl bg-white dark:bg-neutral-800"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-white dark:bg-neutral-800">{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{t(c, c)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="dark:text-neutral-300">{t("location", "Location")}</Label>
              <Select value={form.area_id} onValueChange={(v) => setForm((f) => ({ ...f, area_id: v }))}>
                <SelectTrigger className="mt-1.5 rounded-xl bg-white dark:bg-neutral-800"><SelectValue placeholder={t("select_area", "Select an area")} /></SelectTrigger>
                <SelectContent className="bg-white dark:bg-neutral-800">{areas.map((a) => <SelectItem key={a.id} value={a.id}>{t(a.name, a.name)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="dark:text-neutral-300">{t("description", "Description")} <span className="text-neutral-400 font-normal">(optional)</span></Label>
              <Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="mt-1.5 rounded-xl bg-white dark:bg-neutral-800" placeholder={t("describe_what_you_noticed", "Describe what you noticed…")} />
            </div>
            <Button disabled={submitting} onClick={submit}
              className="w-full rounded-full bg-neutral-900 hover:bg-neutral-800 text-white font-semibold">
              {submitting ? t("loading", "Submitting…") : t("submit", "Submit Complaint")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* success dialog */}
      <Dialog open={!!done} onOpenChange={() => setDone(null)}>
        <DialogContent className="rounded-3xl bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white max-w-sm">
          {done && (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-xl font-bold">{t("complaint_submitted", "Complaint Submitted")}</h3>
              <p className="text-sm text-neutral-500">
                {t("your_complaint_tracking_number_is", "Your complaint tracking number is")}{" "}
                <b className="text-neutral-900 dark:text-white font-mono">{done.complaint_number}</b>.
              </p>
              {done.ai_corroborated && (
                <div className="rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/40 p-3.5 text-left text-xs text-sky-800 dark:text-sky-300 flex items-start gap-2">
                  <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    <b>{t("ai_insights", "AI Corroboration")}:</b> {done.ai_note || "Nearby IoT sensors corroborated elevated environmental levels."}
                  </span>
                </div>
              )}
              <Button onClick={() => setDone(null)} className="w-full rounded-full bg-neutral-900 hover:bg-neutral-800 text-white font-semibold">
                {t("done", "Done")}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
