import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export function TrendChart({ data, dataKey = "noise", color = "#38bdf8", unit = "dB", height = 160 }) {
  const chartData = (data || []).map((d, i) => ({ i, value: d[dataKey], t: d.t }));
  const gid = `grad-${dataKey}-${color.replace("#", "")}`;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="i" hide />
          <YAxis hide domain={["dataMin - 4", "dataMax + 6"]} />
          <Tooltip
            cursor={{ stroke: "#e5e5e5" }}
            contentStyle={{ borderRadius: 14, border: "none", boxShadow: "0 8px 30px rgba(0,0,0,0.08)", fontSize: 12, padding: "8px 12px" }}
            labelFormatter={() => ""}
            formatter={(v) => [`${v} ${unit}`, dataKey === "noise" ? "Noise" : "PM2.5"]}
          />
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2.4} fill={`url(#${gid})`} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
