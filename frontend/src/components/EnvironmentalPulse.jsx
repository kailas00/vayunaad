import { useMemo } from "react";
import { s } from "@/lib/status";

// Combines a soundwave + airflow particles. Intensity driven by status.
export function EnvironmentalPulse({ status = "green", height = 120, className = "" }) {
  const st = s(status);
  const amp = status === "red" ? 22 : status === "yellow" ? 14 : 8;
  const speed = status === "red" ? "2.2s" : status === "yellow" ? "3.2s" : "5s";
  const color = st.hex;

  const wave = useMemo(() => {
    const w = 240;
    let d = `M0 60`;
    for (let x = 0; x <= w; x += 12) {
      const y = 60 + Math.sin(x / 14) * amp;
      d += ` L${x} ${y.toFixed(1)}`;
    }
    return d;
  }, [amp]);

  const particles = Array.from({ length: status === "green" ? 6 : 12 });

  return (
    <div className={`relative overflow-hidden rounded-2xl ${className}`} style={{ height }}>
      <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 30% 40%, ${color}18, transparent 70%)` }} />
      {particles.map((_, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${8 + i * 8}%`,
            bottom: "10%",
            width: 4,
            height: 4,
            background: color,
            opacity: 0.5,
            animation: `vn-float ${2 + (i % 4)}s ease-in ${i * 0.3}s infinite`,
          }}
        />
      ))}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 240 120" preserveAspectRatio="none">
        <g style={{ animation: `vn-wave ${speed} linear infinite` }}>
          <path d={wave} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
          <path d={wave} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" opacity="0.9" transform="translate(240,0)" />
        </g>
        <g style={{ animation: `vn-wave ${speed} linear infinite`, opacity: 0.35 }}>
          <path d={wave} fill="none" stroke={color} strokeWidth="1.4" transform="translate(0,14)" />
          <path d={wave} fill="none" stroke={color} strokeWidth="1.4" transform="translate(240,14)" />
        </g>
      </svg>
    </div>
  );
}
