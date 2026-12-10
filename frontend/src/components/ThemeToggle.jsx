import { useTheme } from "@/context/ThemeContext";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle({ className = "" }) {
  const { isDark, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      aria-label="Toggle dark mode"
      className={`w-10 h-10 rounded-full bg-white border border-neutral-200 flex items-center justify-center text-neutral-500 hover:text-neutral-900 transition-colors ${className}`}
    >
      {isDark ? <Sun className="w-[18px] h-[18px]" strokeWidth={1.7} /> : <Moon className="w-[18px] h-[18px]" strokeWidth={1.7} />}
    </button>
  );
}
