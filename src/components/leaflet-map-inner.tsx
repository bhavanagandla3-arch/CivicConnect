import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import type { Complaint } from "@/lib/queries";

export function LeafletMapInner({ complaints, height }: { complaints: Complaint[]; height: number }) {
  const points = complaints.filter((c) => c.latitude != null && c.longitude != null);
  const center: [number, number] = points.length
    ? [points[0].latitude!, points[0].longitude!]
    : [17.385, 78.4867]; // Hyderabad default
  const colorFor = (p: string) =>
    p === "critical" ? "#dc2626" : p === "high" ? "#f59e0b" : p === "medium" ? "#2563eb" : "#16a34a";
  return (
    <div className="rounded-lg overflow-hidden border" style={{ height }}>
      <MapContainer center={center} zoom={points.length ? 13 : 6} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.map((c) => (
          <CircleMarker
            key={c.id}
            center={[c.latitude!, c.longitude!]}
            radius={8 + Math.min(c.upvote_count, 10)}
            pathOptions={{ color: colorFor(c.priority), fillColor: colorFor(c.priority), fillOpacity: 0.6 }}
          >
            <Popup>
              <div className="text-sm">
                <div className="font-semibold">{c.title}</div>
                <div className="opacity-70">{c.location_text}</div>
                <div className="mt-1 text-xs">Priority: {c.priority} · Status: {c.status}</div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}