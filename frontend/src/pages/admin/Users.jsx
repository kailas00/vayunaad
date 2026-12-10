import { DashboardLayout } from "@/components/DashboardLayout";
import { usePolling } from "@/hooks/usePolling";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/api";
import { cn } from "@/lib/utils";

const ROLE_STYLE = { admin: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300", authority: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300", citizen: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300" };

export default function Users() {
  const { t } = useLanguage();
  const { data } = usePolling(async () => (await api.get("/admin/users")).data, 8000);

  return (
    <DashboardLayout title={t("users", "User Management")} subtitle="Portal users, roles and status.">
      {!data ? <p className="text-neutral-400">{t("loading", "Loading…")}</p> : (
        <div className="vn-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 dark:bg-neutral-800 text-left text-xs text-neutral-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3 font-semibold">{t("profile", "Name")}</th>
                  <th className="px-6 py-3 font-semibold">{t("email_label", "Email")}</th>
                  <th className="px-6 py-3 font-semibold">{t("users", "Role")}</th>
                  <th className="px-6 py-3 font-semibold">{t("status", "Status")}</th>
                </tr>
              </thead>
              <tbody>
                {data.map((u) => (
                  <tr key={u.id} className="border-t border-neutral-50 dark:border-neutral-800">
                    <td className="px-6 py-3.5 font-semibold text-neutral-900 dark:text-white">{u.name}</td>
                    <td className="px-6 py-3.5 text-neutral-600 dark:text-neutral-300">{u.email}</td>
                    <td className="px-6 py-3.5"><span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold capitalize", ROLE_STYLE[u.role])}>{t(u.role, u.role)}</span></td>
                    <td className="px-6 py-3.5"><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />{t(u.status, u.status)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
