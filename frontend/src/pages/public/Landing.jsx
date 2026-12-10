import { Link } from "react-router-dom";
import { PublicLayout } from "@/components/PublicLayout";
import { Radio, Brain, ShieldCheck, ArrowRight, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import whiteModeVideo from "@/assets/whitemode.mp4";
import darkModeVideo from "@/assets/darkmode.mp4";

export default function Landing() {
  const { t } = useLanguage();
  const { isDark } = useTheme();

  const concepts = [
    { icon: Radio, title: t("monitor_title", "Monitor"), text: t("monitor_desc", "Environmental sensors continuously observe noise and particulate conditions.") },
    { icon: Brain, title: t("understand_title", "Understand"), text: t("understand_desc", "The system analyses patterns and identifies unusual or persistent events.") },
    { icon: ShieldCheck, title: t("respond_title", "Respond"), text: t("respond_desc", "Authorities can investigate important events and monitor improvements.") },
  ];

  return (
    <PublicLayout>
      {/* hero section */}
      <section className="relative min-h-[680px] flex items-center justify-center overflow-hidden py-16 md:py-24 px-5 md:px-8">
        {/* Background Layer: Dynamic Video Background for Light & Dark Mode */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <video
            key={isDark ? "dark-video" : "light-video"}
            autoPlay
            loop
            muted
            playsInline
            className={`w-full h-full object-cover filter blur-[2px] scale-[1.03] ${
              isDark ? "opacity-80" : "opacity-85"
            }`}
            src={isDark ? darkModeVideo : whiteModeVideo}
          />
          {/* Subtle frosted glass gradient overlay for pristine text readability */}
          <div
            className={`absolute inset-0 backdrop-blur-[1px] ${
              isDark
                ? "bg-gradient-to-b from-black/40 via-black/20 to-black/60"
                : "bg-gradient-to-b from-white/35 via-white/15 to-white/60"
            }`}
          />
        </div>

        {/* Hero Glass Card for high visibility and stunning aesthetic */}
        <div className="relative z-10 max-w-4xl mx-auto text-center backdrop-blur-xl bg-white/70 dark:bg-neutral-900/75 border border-white/60 dark:border-white/10 rounded-3xl p-8 sm:p-12 md:p-16 shadow-2xl vn-fade-up">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 dark:bg-neutral-800/90 border border-neutral-200/80 dark:border-neutral-700/60 text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-8 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> {t("smart_city_badge", "Smart City Environmental Portal · Working Prototype")}
          </span>
          <h1 className="font-display text-5xl md:text-7xl font-extrabold tracking-tight text-neutral-900 dark:text-white drop-shadow-sm">
            VayuNaad
          </h1>
          <p className="font-display text-xl md:text-2xl font-semibold text-neutral-600 dark:text-amber-400/90 mt-3">
            {t("where_air_meets_sound", "Where Air Meets Sound.")}
          </p>
          <p className="max-w-2xl mx-auto text-base md:text-lg text-neutral-700 dark:text-neutral-300 mt-6 leading-relaxed font-medium">
            {t("hero_sub", "VayuNaad helps citizens understand neighbourhood noise and particulate conditions while helping authorities identify recurring environmental hotspots.")}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mt-9">
            <Link to="/map"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-neutral-900 dark:bg-amber-500 text-white dark:text-neutral-950 font-bold hover:bg-neutral-800 dark:hover:bg-amber-400 transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]">
              {t("explore_map_btn", "Explore Environmental Map")} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/how-it-works"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/80 dark:bg-neutral-800/80 border border-neutral-300 dark:border-neutral-600 text-neutral-900 dark:text-white font-semibold hover:bg-white dark:hover:bg-neutral-700 transition-all backdrop-blur-md shadow-sm">
              {t("how_it_works", "How It Works")}
            </Link>
          </div>
        </div>
      </section>

      {/* three concepts */}
      <section className="relative z-10 max-w-6xl mx-auto px-5 md:px-8 pb-24 -mt-4">
        <div className="grid md:grid-cols-3 gap-6">
          {concepts.map((c) => (
            <div
              key={c.title}
              className="vn-card p-8 group hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-2xl bg-neutral-900 dark:bg-amber-500 text-white dark:text-neutral-950 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <c.icon className="w-6 h-6" strokeWidth={1.8} />
              </div>
              <h3 className="font-display text-xl font-bold text-neutral-900 dark:text-white">{c.title}</h3>
              <p className="text-neutral-600 dark:text-neutral-300 mt-2.5 leading-relaxed text-sm sm:text-base font-normal">{c.text}</p>
            </div>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
