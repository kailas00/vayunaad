export const STATUS = {
  green: { dot: "bg-emerald-500", text: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", hex: "#10b981", label: "Normal" },
  yellow: { dot: "bg-amber-500", text: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200", hex: "#f59e0b", label: "Elevated" },
  red: { dot: "bg-rose-500", text: "text-rose-700", bg: "bg-rose-50", border: "border-rose-200", hex: "#f43f5e", label: "Attention Required" },
  grey: { dot: "bg-neutral-400", text: "text-neutral-600", bg: "bg-neutral-100", border: "border-neutral-200", hex: "#a3a3a3", label: "No Recent Data" },
};

export const PRIORITY = {
  high: { text: "text-rose-700", bg: "bg-rose-50", border: "border-rose-200", label: "High Priority" },
  medium: { text: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200", label: "Medium Priority" },
  low: { text: "text-neutral-600", bg: "bg-neutral-100", border: "border-neutral-200", label: "Low Priority" },
};

export function s(status) {
  return STATUS[status] || STATUS.grey;
}
