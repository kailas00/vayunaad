import { useLanguage } from "@/context/LanguageContext";
import { Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function LanguageToggle({ className = "" }) {
  const { lang, setLang, languages } = useLanguage();
  const current = languages.find((l) => l.code === lang) || languages[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="Select Language"
          className={`h-10 px-3 rounded-full bg-white border border-neutral-200 flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-neutral-900 hover:border-neutral-300 transition-colors shadow-sm ${className}`}
        >
          <Globe className="w-3.5 h-3.5 text-neutral-500" strokeWidth={1.8} />
          <span>{current.short}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="rounded-2xl bg-white border-neutral-200 shadow-lg p-1.5 min-w-[120px]">
        {languages.map((l) => (
          <DropdownMenuItem
            key={l.code}
            onClick={() => setLang(l.code)}
            className={`rounded-xl text-xs font-semibold px-3 py-2 cursor-pointer flex items-center justify-between ${
              lang === l.code ? "bg-neutral-900 text-white" : "text-neutral-700 hover:bg-neutral-100"
            }`}
          >
            <span>{l.label}</span>
            <span className={`text-[10px] ${lang === l.code ? "text-neutral-300" : "text-neutral-400"}`}>{l.short}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
