import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { usePolling } from "@/hooks/usePolling";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const CAL_STYLE = { Valid: "text-emerald-700 bg-emerald-50", "Due Soon": "text-amber-700 bg-amber-50", Due: "text-rose-700 bg-rose-50" };

export default function Sensors() {
  const { t } = useLanguage();
  const { data } = usePolling(async () => (await api.get("/admin/sensors")).data, 4000);
  const [detail, setDetail] = useState(null);

  const open = async (id) => {
    const { data } = await api.get(`/admin/sensors/${id}`);
    setDetail(data);
  };

  return (
    <DashboardLayout title={t("sensors", "Sensor Management")} subtitle="Every sensor in the VayuNaad network.">
      {!data ? <p className="text-neutral-400">{t("loading", "Loading…")}</p> : (
        <div className="vn-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 dark:bg-neutral-800 text-left text-xs text-neutral-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3 font-semibold">{t("sensors", "Sensor")}</th>
                  <th className="px-6 py-3 font-semibold">{t("location", "Location")}</th>
                  <th className="px-6 py-3 font-semibold">{t("status", "Status")}</th>
                  <th className="px-6 py-3 font-semibold">{t("updated", "Last Update")}</th>
                  <th className="px-6 py-3 font-semibold">{t("maintenance", "Calibration")}</th>
                </tr>
              </thead>
              <tbody>
                {data.map((s) => (
                  <tr key={s.id} onClick={() => open(s.id)}
                    className="border-t border-neutral-50 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 cursor-pointer transition-colors">
                    <td className="px-6 py-3.5 font-semibold text-neutral-900 dark:text-white">{s.code}</td>
                    <td className="px-6 py-3.5 text-neutral-600 dark:text-neutral-300">{t(s.area_name, s.area_name)}</td>
                    <td className="px-6 py-3.5">
                      <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold",
                        s.status === "online" ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400")}>
                        <span className={cn("w-1.5 h-1.5 rounded-full", s.status === "online" ? "bg-emerald-500" : "bg-rose-500")} />
                        {s.status === "online" ? t("online", "Online") : t("offline", "Offline")}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-neutral-500 dark:text-neutral-400">{s.last_update}</td>
                    <td className="px-6 py-3.5">
                      <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold", CAL_STYLE[s.calibration])}>{s.calibration}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={!!detail} onOpenChange={() => setDetail(null)}>
        <DialogContent className="rounded-3xl bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white">
          {detail && (
            <>
              <DialogHeader><DialogTitle className="font-display">{t("sensors", "Sensor")} {detail.code}</DialogTitle></DialogHeader>
              <div className="space-y-2.5 text-sm pt-2">
                {[
                  [t("location", "Location"), t(detail.area_name, detail.area_name)],
                  [t("status", "Status"), detail.status === "online" ? t("online", "Online") : t("offline", "Offline")],
                  [t("updated", "Last update"), detail.last_update],
                  [t("noise", "Noise sensor"), detail.noise != null ? `${detail.noise} dB(A)` : t("no_recent_data", "No recent data")],
                  [t("air_pm25", "PM sensor"), detail.pm25 != null ? `${detail.pm25} µg/m³ (PM10 ${detail.pm10})` : t("no_recent_data", "No recent data")],
                  ["Connectivity", detail.connectivity],
                  [t("maintenance", "Calibration"), detail.calibration],
                  [t("firmware", "Firmware"), detail.firmware],
                  [t("maintenance", "Maintenance"), detail.maintenance]
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-neutral-50 dark:border-neutral-800 pb-2 last:border-0">
                    <span className="text-neutral-500 dark:text-neutral-400">{k}</span>
                    <span className="font-semibold text-neutral-900 dark:text-neutral-100">{v}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
