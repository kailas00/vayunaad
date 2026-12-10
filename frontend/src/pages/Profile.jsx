import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";

export default function Profile() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <DashboardLayout title={t("profile", "Profile")}>
      <div className="max-w-md">
        <div className="vn-card p-8">
          <div className="w-16 h-16 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 flex items-center justify-center text-2xl font-bold mb-5">
            {(user?.name || "U").slice(0, 1)}
          </div>
          <h2 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">{user?.name}</h2>
          <p className="text-neutral-500">{user?.email}</p>
          <span className="inline-block mt-3 px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-xs font-semibold text-neutral-600 dark:text-neutral-300 capitalize">
            {t(user?.role, user?.role)}
          </span>
          <Button onClick={() => { logout(); navigate("/"); }}
            className="mt-8 w-full rounded-full bg-neutral-900 hover:bg-neutral-800 text-white gap-2 font-semibold">
            <LogOut className="w-4 h-4" /> {t("logout", "Log out")}
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
