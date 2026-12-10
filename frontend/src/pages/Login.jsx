import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { Logo } from "@/components/Logo";
import { EnvironmentalPulse } from "@/components/EnvironmentalPulse";
import { DemoBadge } from "@/components/DemoBadge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, ShieldCheck, ArrowLeft, ArrowRight, Zap, Settings } from "lucide-react";

const ROLE_HOME = { citizen: "/app/my-area", authority: "/authority", admin: "/admin" };
const CREDS = {
  citizen: { email: "citizen@vayunaad.in", password: "Citizen@123" },
  authority: { email: "authority@vayunaad.gov", password: "Authority@123" },
  admin: { email: "admin@vayunaad.in", password: "Admin@123" },
};

export default function Login() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [mode, setMode] = useState("choose"); // choose | citizen | authority | admin
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e, creds) => {
    if (e) e.preventDefault();
    setError("");
    setLoading(true);
    const c = creds || { email, password };
    const res = await login(c.email, c.password);
    setLoading(false);
    if (res.ok) navigate(ROLE_HOME[res.role] || "/");
    else setError(res.error);
  };

  const open = (m) => { setMode(m); setError(""); setEmail(""); setPassword(""); };

  const isCitizen = mode === "citizen";
  const title = isCitizen
    ? t("citizen", "Citizen") + " " + t("sign_in_btn", "sign in")
    : mode === "admin"
    ? t("admin", "Admin") + " " + t("sign_in_btn", "sign in")
    : t("authority", "Authority") + " " + t("sign_in_btn", "sign in");

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-canvas relative">
      <div className="!absolute top-5 right-5 z-30 flex items-center gap-2">
        <LanguageToggle />
        <ThemeToggle />
      </div>

      {/* brand side */}
      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden" style={{ background: "linear-gradient(160deg,#141518,#1f2126)" }}>
        <div className="opacity-40 absolute inset-0"><EnvironmentalPulse status="green" height={900} /></div>
        <div className="relative"><Logo light /></div>
        <div className="relative">
          <h2 className="font-display text-4xl font-extrabold text-white leading-tight">
            {t("where_air_meets_sound", "Where Air Meets Sound.")}
          </h2>
          <p className="text-neutral-400 mt-4 max-w-sm">
            {t("hero_sub", "Know the noise and air around you. Report problems. Help your city act faster.")}
          </p>
        </div>
        <p className="relative text-xs text-neutral-500">
          Smart City Environmental Intelligence Platform · Working Prototype
        </p>
      </div>

      {/* right side */}
      <div className="flex items-center justify-center p-6 relative">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(600px 400px at 60% 30%, color-mix(in srgb, var(--accent) 18%, transparent), transparent)" }} />

        <div className="w-full max-w-sm relative">
          <div className="lg:hidden mb-8 flex justify-center"><Logo /></div>

          {mode === "choose" ? (
            <div className="vn-fade-up">
              <h1 className="font-display text-2xl font-bold text-neutral-900 text-center">
                {t("who_are_you", "Who are you?")}
              </h1>
              <p className="text-neutral-500 text-sm mt-1 mb-6 text-center">
                {t("choose_sign_in", "Choose how you want to sign in.")}
              </p>
              
              {/* Instant 1-click demo direct shortcuts */}
              <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 shadow-sm">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 uppercase tracking-wider mb-2">
                  <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {t("instant_demo_access", "Instant 1-Click Demo Access")}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    disabled={loading}
                    onClick={() => submit(null, CREDS.citizen)}
                    className="px-2 py-2.5 rounded-xl bg-white dark:bg-neutral-800 border border-amber-200 dark:border-amber-700 text-xs font-bold text-neutral-900 dark:text-white hover:bg-neutral-900 hover:text-white dark:hover:bg-amber-500 dark:hover:text-neutral-950 transition-all shadow-sm flex flex-col items-center justify-center text-center"
                  >
                    <span>{t("citizen", "Citizen")}</span>
                    <span className="text-[10px] text-neutral-400 font-normal">{t("portal", "Portal")}</span>
                  </button>
                  <button
                    disabled={loading}
                    onClick={() => submit(null, CREDS.authority)}
                    className="px-2 py-2.5 rounded-xl bg-white dark:bg-neutral-800 border border-amber-200 dark:border-amber-700 text-xs font-bold text-neutral-900 dark:text-white hover:bg-neutral-900 hover:text-white dark:hover:bg-amber-500 dark:hover:text-neutral-950 transition-all shadow-sm flex flex-col items-center justify-center text-center"
                  >
                    <span>{t("authority", "Authority")}</span>
                    <span className="text-[10px] text-neutral-400 font-normal">{t("command", "Command")}</span>
                  </button>
                  <button
                    disabled={loading}
                    onClick={() => submit(null, CREDS.admin)}
                    className="px-2 py-2.5 rounded-xl bg-white dark:bg-neutral-800 border border-amber-200 dark:border-amber-700 text-xs font-bold text-neutral-900 dark:text-white hover:bg-neutral-900 hover:text-white dark:hover:bg-amber-500 dark:hover:text-neutral-950 transition-all shadow-sm flex flex-col items-center justify-center text-center"
                  >
                    <span>{t("admin", "Admin")}</span>
                    <span className="text-[10px] text-neutral-400 font-normal">{t("control", "Control")}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <RoleCard icon={User} title={t("citizen", "Citizen")} desc={t("citizen_role_desc", "Check my area, report noise or air problems.")} onClick={() => open("citizen")} />
                <RoleCard icon={ShieldCheck} title={t("authority", "Authority")} desc={t("authority_role_desc", "Respond to alerts and citizen complaints.")} onClick={() => open("authority")} />
              </div>
            </div>
          ) : (
            <div className="vn-fade-up rounded-3xl p-7 vn-glass-panel vn-shadow-lg">
              <button onClick={() => open("choose")}
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-900 transition-colors">
                <ArrowLeft className="w-4 h-4" /> {t("back", "Back")}
              </button>
              <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">{title}</h1>
              <p className="text-neutral-500 text-sm mt-1 mb-6">{t("choose_sign_in", "Enter your details or use 1-click demo login below.")}</p>

              {/* 1-Click Demo Login button for current role */}
              <button
                disabled={loading}
                onClick={() => submit(null, CREDS[mode])}
                className="mb-3 w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold text-sm transition-all shadow-sm hover:shadow"
              >
                <Zap className="w-4 h-4 fill-neutral-950" />
                {loading ? t("signing_in", "Signing in…") : t(`one_click_${mode}`, `1-Click Demo Login as ${mode.charAt(0).toUpperCase() + mode.slice(1)}`)}
              </button>

              {/* In Authority mode, also provide 1-click Admin button right away */}
              {mode === "authority" && (
                <button
                  disabled={loading}
                  onClick={() => submit(null, CREDS.admin)}
                  className="mb-4 w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-semibold text-xs transition-colors"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>{t("one_click_admin", "1-Click Demo Login as Admin")}</span>
                </button>
              )}

              <div className="relative flex py-2 items-center mb-4">
                <div className="flex-grow border-t border-neutral-200 dark:border-neutral-700"></div>
                <span className="flex-shrink mx-3 text-xs text-neutral-400 uppercase tracking-wider font-semibold">
                  {t("enter_credentials", "Or enter credentials")}
                </span>
                <div className="flex-grow border-t border-neutral-200 dark:border-neutral-700"></div>
              </div>

              <form onSubmit={submit} className="space-y-4">
                <div>
                  <Label htmlFor="email" className="text-neutral-700 dark:text-neutral-300">{t("email_label", "Email")}</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    required className="mt-1.5 rounded-xl bg-white dark:bg-neutral-800" placeholder="you@example.com" />
                </div>
                <div>
                  <Label htmlFor="password" className="text-neutral-700 dark:text-neutral-300">{t("password_label", "Password")}</Label>
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                    required className="mt-1.5 rounded-xl bg-white dark:bg-neutral-800" placeholder="••••••••" />
                </div>
                {error && <p className="text-sm text-rose-600 font-medium">{error}</p>}
                <Button type="submit" disabled={loading} className="w-full rounded-full bg-neutral-900 hover:bg-neutral-800 text-white h-11 font-semibold">
                  {loading ? t("signing_in", "Signing in…") : t("sign_in_btn", "Sign in")}
                </Button>
              </form>

              {mode === "authority" && (
                <button onClick={() => open("admin")}
                  className="mt-5 w-full text-center text-xs font-semibold text-neutral-400 hover:text-neutral-700 transition-colors flex items-center justify-center gap-1">
                  {t("admin_access_link", "Admin access")} <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      <DemoBadge />
    </div>
  );
}

function RoleCard({ icon: Icon, title, desc, onClick }) {
  return (
    <button onClick={onClick}
      className="w-full text-left rounded-3xl p-5 vn-glass-panel hover:shadow-lg transition-shadow flex items-center gap-4 group">
      <span className="w-12 h-12 rounded-2xl bg-neutral-900 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
        <Icon className="w-6 h-6" strokeWidth={1.7} />
      </span>
      <span className="min-w-0">
        <span className="block font-display font-bold text-neutral-900 dark:text-white">{title}</span>
        <span className="block text-sm text-neutral-500">{desc}</span>
      </span>
      <ArrowRight className="w-5 h-5 text-neutral-300 ml-auto shrink-0 group-hover:text-neutral-600 transition-colors" />
    </button>
  );
}
