import { useState, useEffect } from "react";
import { useLanguage, LANGUAGES } from "@/context/LanguageContext";
import { Button } from "@/components/ui/button";
import { Globe, Check, ArrowRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const DETAILS = {
  en: {
    title: "Choose Your Preferred Language",
    subtitle: "English is primary. You can change your language anytime from the top bar.",
    badge: "Primary / Default",
    desc: "Full environmental telemetry, noise monitoring, and AI insights in English.",
    cta: "Continue to VayuNaad",
  },
  ta: {
    title: "விருப்பமான மொழியைத் தேர்ந்தெடுக்கவும்",
    subtitle: "முதன்மையான மொழி ஆங்கிலம். மேலே உள்ள பட்டியில் எப்போது வேண்டுமானாலும் மாற்றலாம்.",
    badge: "தமிழ் பதிப்பு",
    desc: "சுற்றுச்சூழல் கண்காணிப்பு, சத்த எச்சரிக்கைகள் மற்றும் AI பகுப்பாய்வு தமிழில்.",
    cta: "தொடரவும் (Continue)",
  },
  hi: {
    title: "अपनी पसंदीदा भाषा चुनें",
    subtitle: "अंग्रेजी प्राथमिक है। आप शीर्ष पट्टी से कभी भी भाषा बदल सकते हैं।",
    badge: "हिंदी संस्करण",
    desc: "पर्यावरण निगरानी, ध्वनि अलर्ट और AI इनसाइट्स हिंदी में।",
    cta: "जारी रखें (Continue)",
  },
};

export function LanguageModal({ forceOpen = false, onClose }) {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(lang || "en");

  useEffect(() => {
    const confirmed = localStorage.getItem("vn_lang_confirmed");
    if (!confirmed || forceOpen) {
      setOpen(true);
    }
  }, [forceOpen]);

  if (!open && !forceOpen) return null;

  const currentDetails = DETAILS[selected] || DETAILS.en;

  const handleConfirm = () => {
    setLang(selected);
    localStorage.setItem("vn_lang_confirmed", "true");
    setOpen(false);
    if (onClose) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="w-full max-w-lg rounded-3xl p-7 vn-glass-panel shadow-2xl border border-white/30 bg-white/95 dark:bg-neutral-900/95 text-neutral-900 dark:text-white vn-fade-up relative overflow-hidden">
        {/* Glow accent in corner */}
        <div
          className="absolute -top-16 -right-16 w-48 h-48 rounded-full pointer-events-none opacity-20"
          style={{ background: "radial-gradient(circle, var(--accent) 0%, transparent 70%)" }}
        />

        <div className="flex items-center gap-2.5 mb-2">
          <span
            className="w-9 h-9 rounded-2xl flex items-center justify-center text-white shrink-0"
            style={{ background: "var(--accent)" }}
          >
            <Globe className="w-5 h-5" strokeWidth={1.8} />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Language Preference / மொழி / भाषा
          </span>
        </div>

        <h2 className="font-display text-2xl font-bold tracking-tight mt-1 text-neutral-900 dark:text-white">
          {currentDetails.title}
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 mb-6">
          {currentDetails.subtitle}
        </p>

        {/* 3 Language Options */}
        <div className="space-y-3 mb-6">
          {LANGUAGES.map((l) => {
            const isSelected = selected === l.code;
            const meta = DETAILS[l.code];
            const isPrimary = l.code === "en";

            return (
              <button
                key={l.code}
                type="button"
                onClick={() => setSelected(l.code)}
                className={cn(
                  "w-full text-left p-4 rounded-2xl border-2 transition-all flex items-start justify-between gap-4 group relative",
                  isSelected
                    ? "border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-800/80 shadow-sm"
                    : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-300 dark:hover:border-neutral-700"
                )}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-base text-neutral-900 dark:text-white">
                      {l.label}
                    </span>
                    {isPrimary ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-neutral-950 uppercase tracking-wider flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5 fill-neutral-950" /> Primary
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                        {meta.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                    {meta.desc}
                  </p>
                </div>

                <div
                  className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 transition-colors",
                    isSelected
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                      : "border border-neutral-300 dark:border-neutral-700 text-transparent"
                  )}
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Action Button */}
        <Button
          onClick={handleConfirm}
          className="w-full rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-100 h-12 text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
        >
          <span>{currentDetails.cta}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
