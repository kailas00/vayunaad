export function DemoBadge() {
  return (
    <div
      className="fixed bottom-4 right-4 z-[60] bg-neutral-900/90 backdrop-blur text-white text-[10px] sm:text-xs px-3 sm:px-4 py-1.5 rounded-full uppercase tracking-widest font-bold vn-shadow-lg pointer-events-none flex items-center gap-2 border border-white/10"
    >
      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
      Working Prototype
    </div>
  );
}
