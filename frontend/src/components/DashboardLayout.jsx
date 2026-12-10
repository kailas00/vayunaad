import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { Logo } from "@/components/Logo";
import { DemoBadge } from "@/components/DemoBadge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { cn } from "@/lib/utils";
import {
  Home, Map, Search, MessageSquareWarning, User, LayoutDashboard, Bell,
  ShieldAlert, Radio, Users, SlidersHorizontal, Activity, LogOut, MapPinned,
} from "lucide-react";

const NAV = {
  citizen: [
    { to: "/app/my-area", key: "my_area", fallback: "My Area", icon: Home },
    { to: "/app/map", key: "map", fallback: "Map", icon: Map },
    { to: "/app/explore", key: "explore", fallback: "Explore", icon: Search },
    { to: "/app/complaints", key: "complaints", fallback: "Complaints", icon: MessageSquareWarning },
    { to: "/app/profile", key: "profile", fallback: "Profile", icon: User },
  ],
  authority: [
    { to: "/authority", key: "command_center", fallback: "Command Center", icon: LayoutDashboard, end: true },
    { to: "/authority/alerts", key: "alerts", fallback: "Alerts", icon: ShieldAlert },
    { to: "/authority/map", key: "map", fallback: "Map", icon: Map },
    { to: "/authority/complaints", key: "complaints", fallback: "Complaints", icon: MessageSquareWarning },
    { to: "/authority/profile", key: "profile", fallback: "Profile", icon: User },
  ],
  admin: [
    { to: "/admin", key: "system_health", fallback: "System Health", icon: Activity, end: true },
    { to: "/admin/sensors", key: "sensors", fallback: "Sensors", icon: Radio },
    { to: "/admin/zones", key: "zones", fallback: "Zones", icon: MapPinned },
    { to: "/admin/users", key: "users", fallback: "Users", icon: Users },
    { to: "/admin/demo", key: "demo_control", fallback: "Demo Control", icon: SlidersHorizontal },
  ],
};

const ROLE_KEYS = {
  citizen: "citizen",
  authority: "authority",
  admin: "admin",
};

export function DashboardLayout({ children, title, subtitle }) {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const items = NAV[user?.role] || [];

  return (
    <div className="min-h-screen flex bg-canvas">
      {/* desktop sidebar */}
      <aside className="hidden md:flex flex-col items-center w-20 shrink-0 bg-white dark:bg-neutral-900 border-r border-neutral-100 dark:border-neutral-800 py-6 sticky top-0 h-screen">
        <NavLink to="/" className="mb-8"><Logo size={30} showText={false} /></NavLink>
        <nav className="flex flex-col gap-2 flex-1">
          {items.map((it) => {
            const label = t(it.key, it.fallback);
            return (
              <NavLink
                key={it.to}
                to={it.to}
                end={it.end}
                className={({ isActive }) =>
                  cn("group relative w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
                    isActive ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900" : "text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-700 dark:hover:text-neutral-200")
                }
                title={label}
              >
                <it.icon className="w-[20px] h-[20px]" strokeWidth={1.7} />
                <span className="pointer-events-none absolute left-14 whitespace-nowrap bg-neutral-900 dark:bg-neutral-800 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity z-50 shadow-md">
                  {label}
                </span>
              </NavLink>
            );
          })}
        </nav>
        <button onClick={() => { logout(); navigate("/"); }}
          className="w-12 h-12 rounded-2xl flex items-center justify-center text-neutral-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-600 transition-colors" title={t("logout", "Log out")}>
          <LogOut className="w-5 h-5" strokeWidth={1.7} />
        </button>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* topbar */}
        <header className="sticky top-0 z-40 h-16 flex items-center justify-between px-5 md:px-8 glass-header border-b border-neutral-100 dark:border-neutral-800">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
              {t(ROLE_KEYS[user?.role] || "citizen", user?.role || "Citizen")}
            </p>
            <h1 className="font-display text-lg md:text-xl font-bold text-neutral-900 dark:text-white truncate">
              {typeof title === "string" ? t(title, title) : title}
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <LanguageToggle />
            <ThemeToggle />
            <button className="relative w-10 h-10 rounded-full bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors">
              <Bell className="w-[18px] h-[18px]" strokeWidth={1.7} />
              <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-rose-500" />
            </button>
            <div className="flex items-center gap-2.5 pl-1">
              <div className="w-9 h-9 rounded-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 flex items-center justify-center text-sm font-bold">
                {(user?.name || "U").slice(0, 1)}
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="text-sm font-semibold text-neutral-900 dark:text-white">{user?.name}</p>
                <p className="text-[11px] text-neutral-400 capitalize">{t(user?.role || "citizen", user?.role)}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 md:p-8 pb-28 md:pb-8">
          {subtitle && (
            <p className="text-neutral-500 dark:text-neutral-400 mb-6 -mt-1 max-w-2xl">
              {typeof subtitle === "string" ? t(subtitle, subtitle) : subtitle}
            </p>
          )}
          {children}
        </main>
      </div>

      {/* mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-neutral-900 border-t border-neutral-100 dark:border-neutral-800 flex justify-around py-2">
        {items.slice(0, 5).map((it) => {
          const label = t(it.key, it.fallback);
          return (
            <NavLink key={it.to} to={it.to} end={it.end}
              className={({ isActive }) => cn("flex flex-col items-center gap-1 px-2 py-1 rounded-xl text-[10px] font-semibold",
                isActive ? "text-neutral-900 dark:text-white" : "text-neutral-400")}>
              <it.icon className="w-5 h-5" strokeWidth={1.7} />
              {label.split(" ")[0]}
            </NavLink>
          );
        })}
      </nav>

      <DemoBadge />
    </div>
  );
}
