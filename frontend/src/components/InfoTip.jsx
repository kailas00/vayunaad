import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Info } from "lucide-react";

// Tap-friendly one-line explainer for technical terms (great on a projector).
export function InfoTip({ text, label, className = "" }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={label ? `What is ${label}?` : "More info"}
          className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-neutral-400 hover:text-neutral-700 transition-colors align-middle ${className}`}
          onClick={(e) => e.stopPropagation()}
        >
          <Info className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-64 text-sm leading-relaxed rounded-2xl bg-white border-neutral-200 shadow-lg" side="top">
        {label && <p className="font-semibold text-neutral-900 mb-1">{label}</p>}
        <p className="text-neutral-600">{text}</p>
      </PopoverContent>
    </Popover>
  );
}
