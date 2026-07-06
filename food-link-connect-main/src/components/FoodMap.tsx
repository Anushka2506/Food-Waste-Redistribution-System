import { useEffect, useState } from "react";
import type { FoodListing } from "./FoodCard";

export function FoodMap({ listings }: { listings: (FoodListing & { latitude: number | null; longitude: number | null })[] }) {
  const [mounted, setMounted] = useState(false);
  const [Comps, setComps] = useState<any>(null);

  useEffect(() => {
    setMounted(true);
    Promise.all([import("react-leaflet"), import("leaflet")]).then(([rl, L]) => {
      // Fix default marker icons
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-shadow.png",
      });
      // @ts-ignore
      import("leaflet/dist/leaflet.css");
      setComps(rl);
    });
  }, []);

  if (!mounted || !Comps) {
    return <div className="flex h-[500px] items-center justify-center rounded-xl bg-muted">Loading map…</div>;
  }

  const { MapContainer, TileLayer, Marker, Popup } = Comps;
  const withCoords = listings.filter((l) => l.latitude && l.longitude);
  const center: [number, number] = withCoords.length
    ? [withCoords[0].latitude!, withCoords[0].longitude!]
    : [20, 0];

  return (
    <div className="h-[500px] overflow-hidden rounded-xl border">
      <MapContainer center={center} zoom={withCoords.length ? 11 : 2} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {withCoords.map((l) => (
          <Marker key={l.id} position={[l.latitude!, l.longitude!]}>
            <Popup>
              <div className="space-y-1">
                <strong>{l.name}</strong>
                <div className="text-xs">{l.quantity}</div>
                <div className="text-xs text-muted-foreground">{l.locationAddress}</div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
