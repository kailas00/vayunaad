import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { Logo } from "@/components/Logo";
import { DemoBadge } from "@/components/DemoBadge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Button } from "@/components/ui/button";

const ROLE_HOME = { citizen: "/app/my-area", authority: "/authority", admin: "/admin" };

export function PublicLayout({ children }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const links = [
    { to: "/", label: t("home", "Home") },
    { to: "/map", label: t("live_map", "Live Map") },
    { to: "/explore", label: t("check_area", "Check My Area") },
    { to: "/how-it-works", label: t("how_it_works", "How It Works") },
  ];

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <header className="sticky top-0 z-40 glass-header border-b border-neutral-200/40 dark:border-neutral-800/60">
        <div className="max-w-6xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between">
          <Link to="/"><Logo /></Link>
          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <Link key={l.to} to={l.to}
                className="px-3.5 py-2 rounded-full text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-900/5 dark:hover:bg-white/10 hover:text-neutral-900 dark:hover:text-white transition-colors">
                {l.label}
              </Link>
            ))}
          </nav>
          {user ? (
            <div className="flex items-center gap-2">
              <LanguageToggle />
              <ThemeToggle />
              <Button onClick={() => navigate(ROLE_HOME[user.role])} className="rounded-full bg-neutral-900 hover:bg-neutral-800 dark:bg-amber-500 dark:hover:bg-amber-400 dark:text-neutral-950 font-semibold">
                {t("dashboard", "Dashboard")}
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <LanguageToggle />
              <ThemeToggle />
              <Button onClick={() => navigate("/login")} className="rounded-full bg-neutral-900 hover:bg-neutral-800 dark:bg-amber-500 dark:hover:bg-amber-400 dark:text-neutral-950 font-semibold">
                {t("login", "Login")}
              </Button>
            </div>
          )}
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-neutral-200/40 dark:border-neutral-800/60 bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <Logo />
          <p className="text-sm text-neutral-500 dark:text-neutral-400 text-center">VayuNaad — Where Air Meets Sound · Urban Environmental Intelligence Platform · Working Prototype.</p>
        </div>
      </footer>
      <DemoBadge />
    </div>
  );
}
