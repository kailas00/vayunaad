import { cn } from "@/lib/utils";

export function Logo({ className, size = 28, showText = true, light = false }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="vnlogo" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38bdf8" />
            <stop offset="1" stopColor="#6366f1" />
          </linearGradient>
        </defs>
        <path d="M4 14c6-8 14 8 20 0s10-6 12-2" stroke="url(#vnlogo)" strokeWidth="3" strokeLinecap="round" />
        <path d="M4 24c4-4 7 4 10 0s7-6 10-2 8 2 12-2" stroke="url(#vnlogo)" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
        <circle cx="20" cy="30" r="3" fill="url(#vnlogo)" />
      </svg>
      {showText && (
        <span className={cn("font-display font-extrabold text-lg tracking-tight", light ? "text-white" : "text-neutral-900")}>
          Vayu<span className="text-sky-500">Naad</span>
        </span>
      )}
    </div>
  );
}
