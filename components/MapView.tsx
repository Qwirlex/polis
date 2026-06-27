"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { usePolis } from "@/lib/store";
import { CITY, severityColor } from "@/lib/constants";

function pin(color: string, hazard: boolean, selected: boolean): L.DivIcon {
  const ring = selected ? "box-shadow:0 0 0 4px rgba(255,255,255,.85);" : "";
  return L.divIcon({
    className: "polis-pin",
    html: `<div style="width:22px;height:22px;border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);background:${color};border:2px solid #0b1020;${ring}
      display:flex;align-items:center;justify-content:center;">
      <span style="transform:rotate(45deg);font-size:12px;font-weight:700;color:#0b1020;">
      ${hazard ? "!" : ""}</span></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 22],
  });
}

const pendingPin = L.divIcon({
  className: "polis-pin",
  html: `<div style="width:20px;height:20px;border-radius:50%;background:#a5b4fc;
    border:2px dashed #fff;animation:pulse 1.2s infinite;"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function ClickCatcher() {
  const { setPending } = usePolis();
  useMapEvents({
    click(e) {
      setPending({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function MapView() {
  const { reports, selectedId, select, pending } = usePolis();

  return (
    <MapContainer
      center={[CITY.lat, CITY.lng]}
      zoom={CITY.zoom}
      className="h-full w-full"
      style={{ background: "#0b1020" }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; OpenStreetMap &copy; CARTO'
      />
      <ClickCatcher />
      {reports.map((r) => (
        <Marker
          key={r.id}
          position={[r.lat, r.lng]}
          icon={pin(severityColor(r.severity), r.hazard, r.id === selectedId)}
          eventHandlers={{ click: () => select(r.id) }}
        />
      ))}
      {pending && (
        <Marker position={[pending.lat, pending.lng]} icon={pendingPin} />
      )}
    </MapContainer>
  );
}
