import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Tooltip, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { s } from "@/lib/status";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";

const BOUNDS = { latTop: 13.028, latBottom: 12.938, lngLeft: 77.548, lngRight: 77.662 };
const CENTER = [(BOUNDS.latTop + BOUNDS.latBottom) / 2, (BOUNDS.lngLeft + BOUNDS.lngRight) / 2];

function toLatLng(x, y) {
  const lat = BOUNDS.latTop - (y / 100) * (BOUNDS.latTop - BOUNDS.latBottom);
  const lng = BOUNDS.lngLeft + (x / 100) * (BOUNDS.lngRight - BOUNDS.lngLeft);
  return [lat, lng];
}

function pulseIcon(color, size, speed) {
  return L.divIcon({
    className: "vn-pulse-wrap",
    html: `<span class="vn-map-pulse" style="--c:${color};--spd:${speed};width:${size}px;height:${size}px"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function ZoomWatcher({ onZoom }) {
  useMapEvents({ zoomend: (e) => onZoom(e.target.getZoom()) });
  return null;
}

function Flyer({ focus }) {
  const map = useMap();
  useEffect(() => {
    if (focus) map.flyTo(toLatLng(focus.x, focus.y), Math.max(map.getZoom(), 15), { duration: 0.8 });
  }, [focus, map]);
  return null;
}

export function CityMap({
  areas = [], sensors = [], alerts = [], onSelect, selectedId, height = 460,
  showSensors = true, alwaysSensors = false, heat = true, focus = null,
}) {
  const { isDark } = useTheme();
  const { t } = useLanguage();
  const [zoom, setZoom] = useState(13);
  const sensorsVisible = showSensors && (alwaysSensors || zoom >= 14);

  return (
    <div className="relative w-full rounded-3xl overflow-hidden" style={{ height, boxShadow: "0 8px 30px rgba(0,0,0,0.10)", border: "3px solid var(--card)" }}>
      <MapContainer center={CENTER} zoom={13} scrollWheelZoom style={{ height: "100%", width: "100%" }} zoomControl attributionControl>
        <TileLayer key={isDark ? "dark" : "light"} url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19}
          className={isDark ? "vn-tiles-dark" : undefined}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
        <ZoomWatcher onZoom={setZoom} />
        <Flyer focus={focus} />

        {/* heat glow */}
        {heat && areas.map((a) => (
          <CircleMarker key={`heat-${a.id}`} center={toLatLng(a.x, a.y)} radius={34}
            pathOptions={{ stroke: false, fillColor: s(a.status).hex, fillOpacity: a.status === "green" ? 0.10 : a.status === "yellow" ? 0.16 : 0.22 }} interactive={false} />
        ))}

        {/* sensor dots (only when zoomed in, unless alwaysSensors) */}
        {sensorsVisible && sensors.map((sn, i) => (
          <CircleMarker key={`sn-${i}`} center={toLatLng(sn.x, sn.y)} radius={4}
            pathOptions={{ color: "#ffffff", weight: 1, fillColor: sn.status === "offline" ? "#a3a3a3" : s(sn.noise_status || "green").hex, fillOpacity: 0.85 }}>
            <Tooltip>{sn.code}{sn.noise != null ? ` · ${sn.noise} dB` : ` · ${t("offline", "offline")}`}</Tooltip>
          </CircleMarker>
        ))}

        {/* alert pulses */}
        {alerts.map((al, i) => {
          const area = areas.find((a) => a.id === al.area_id);
          const noise = al.noise ?? area?.noise ?? (al.priority === "high" ? 66 : 58);
          const size = noise >= 66 ? 22 : noise >= 58 ? 17 : 13;
          const speed = noise >= 66 ? "1.1s" : noise >= 58 ? "1.5s" : "2s";
          const color = al.priority === "high" ? "#f43f5e" : "#f59e0b";
          return <Marker key={`al-${i}`} position={toLatLng(al.x, al.y)} icon={pulseIcon(color, size, speed)} interactive={false} />;
        })}

        {/* area nodes */}
        {areas.map((a) => {
          const st = s(a.status);
          const active = selectedId === a.id;
          return (
            <CircleMarker key={a.id} center={toLatLng(a.x, a.y)} radius={active ? 15 : 12}
              pathOptions={{ color: active ? "#111" : "#ffffff", weight: active ? 4 : 3, fillColor: st.hex, fillOpacity: 1 }}
              eventHandlers={{ click: () => onSelect && onSelect(a) }}>
              <Tooltip permanent direction="top" offset={[0, -10]} className="vn-map-label">{t(a.name, a.name)}</Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* legend */}
      <div className="absolute bottom-3 left-3 z-[500] vn-glass-panel rounded-2xl px-3 py-2 flex flex-wrap gap-x-3 gap-y-1 pointer-events-none">
        {[["green", t("normal", "Normal")], ["yellow", t("elevated", "Elevated")], ["red", t("attention_required", "Needs attention")], ["grey", t("no_recent_data", "No data")]].map(([k, label]) => (
          <span key={k} className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-600 dark:text-neutral-300">
            <span className="w-2 h-2 rounded-full" style={{ background: s(k).hex }} /> {label}
          </span>
        ))}
      </div>
      {showSensors && !sensorsVisible && (
        <div className="absolute top-3 right-3 z-[500] vn-glass-panel rounded-full px-3 py-1.5 text-[11px] font-medium text-neutral-500 dark:text-neutral-400 pointer-events-none">
          {t("sensors", "Zoom in to see individual sensors")}
        </div>
      )}
    </div>
  );
}
