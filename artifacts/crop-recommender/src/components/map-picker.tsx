import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker as LeafletMarker } from "leaflet";
import { Loader2, MapPin, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";

import "leaflet/dist/leaflet.css";

interface MapPickerProps {
  onPick: (lat: number, lng: number) => void;
  loading?: boolean;
  pinnedCoords?: { lat: number; lng: number } | null;
}

export function MapPicker({ onPick, loading, pinnedCoords }: MapPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);
  const [hint, setHint] = useState(true);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    let L: typeof import("leaflet");

    import("leaflet").then((mod) => {
      L = mod.default ?? mod;

      // Fix default marker icon path (Vite/Leaflet icon URL issue)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(containerRef.current!, {
        center: [39.5, -8.1],
        zoom: 6,
        zoomControl: true,
        attributionControl: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      // Custom green marker icon
      const greenIcon = L.icon({
        iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      });

      map.on("click", (e) => {
        const { lat, lng } = e.latlng;
        setHint(false);
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
        } else {
          markerRef.current = L.marker([lat, lng], { icon: greenIcon }).addTo(map);
        }
        onPick(lat, lng);
      });

      mapRef.current = map;
    });

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external pinnedCoords (e.g. from municipality picker)
  useEffect(() => {
    if (!pinnedCoords || !mapRef.current) return;
    import("leaflet").then((mod) => {
      const L = mod.default ?? mod;
      const { lat, lng } = pinnedCoords;
      const map = mapRef.current!;
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        const greenIcon = L.icon({
          iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
          shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
          iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
        });
        markerRef.current = L.marker([lat, lng], { icon: greenIcon }).addTo(map);
      }
      map.setView([lat, lng], Math.max(map.getZoom(), 10), { animate: true });
      setHint(false);
    });
  }, [pinnedCoords]);

  return (
    <div className="relative rounded-xl overflow-hidden border border-border" style={{ height: 320 }}>
      <div ref={containerRef} style={{ height: "100%", width: "100%", zIndex: 0 }} />

      {hint && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[400]">
          <div className="bg-black/60 text-white text-sm px-4 py-2 rounded-full flex items-center gap-2 backdrop-blur-sm">
            <MapPin className="w-4 h-4 text-primary" />
            Clique no mapa para marcar a sua parcela
          </div>
        </div>
      )}

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-[500]">
          <div className="bg-white rounded-xl px-4 py-3 flex items-center gap-2 shadow-lg text-sm font-medium">
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
            A consultar IPMA + DGT…
          </div>
        </div>
      )}

      <div className="absolute bottom-2 right-2 z-[400] bg-white/90 backdrop-blur-sm text-[10px] text-muted-foreground px-2 py-1 rounded-md border border-border">
        <Navigation className="w-3 h-3 inline mr-1" />
        Portugal Continental
      </div>
    </div>
  );
}
