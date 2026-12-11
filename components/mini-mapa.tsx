"use client";

import { useMemo, useRef } from "react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Coord } from "@/lib/geo";

const pinIcon = L.divIcon({
  className: "",
  html: `<div class="mini-pin">
           <svg viewBox="0 0 32 40" width="32" height="40">
             <ellipse cx="16" cy="37" rx="7" ry="2.5" fill="rgba(0,0,0,.55)"/>
             <path d="M16 2c-6.6 0-12 5.4-12 12 0 9 12 22 12 22s12-13 12-22c0-6.6-5.4-12-12-12z" fill="#FFD60A"/>
             <circle cx="16" cy="14" r="5" fill="#111214"/>
           </svg>
         </div>`,
  iconSize: [32, 40],
  iconAnchor: [16, 37],
});

/** Mini mapa para afinar dónde cae el pin: se arrastra con el dedo. */
export default function MiniMapa({
  centro,
  onMover,
}: {
  centro: Coord;
  onMover: (c: Coord) => void;
}) {
  const markerRef = useRef<L.Marker>(null);
  // El centro inicial se fija una vez; después manda el arrastre del usuario.
  const inicial = useMemo(() => centro, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <MapContainer
      center={[inicial.lat, inicial.lng]}
      zoom={17}
      zoomControl={false}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
        maxZoom={19}
      />
      <Marker
        ref={markerRef}
        position={[centro.lat, centro.lng]}
        icon={pinIcon}
        draggable
        autoPan
        eventHandlers={{
          dragend: () => {
            const p = markerRef.current?.getLatLng();
            if (p) onMover({ lat: p.lat, lng: p.lng });
          },
        }}
      />
    </MapContainer>
  );
}
