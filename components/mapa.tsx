"use client";

import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import "leaflet/dist/leaflet.css";
import { PersonajeArt } from "@/components/personaje-art";
import type { PersonajeId } from "@/lib/personajes";

/** CDMX — Zócalo. */
export const CDMX: [number, number] = [19.4326, -99.1332];

function iconoAvatar(id: PersonajeId) {
  const svg = renderToStaticMarkup(
    <PersonajeArt id={id} className="h-full w-full" />,
  );
  return L.divIcon({
    className: "",
    html: `<div class="fixthis-avatar">
             <div class="fixthis-avatar__halo"></div>
             <div class="fixthis-avatar__art">${svg}</div>
           </div>`,
    iconSize: [56, 56],
    iconAnchor: [28, 50],
  });
}

function AjustarVista({ centro }: { centro: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(centro, map.getZoom());
  }, [map, centro]);
  return null;
}

export default function Mapa({
  personaje,
  centro = CDMX,
}: {
  personaje: PersonajeId;
  centro?: [number, number];
}) {
  return (
    <MapContainer
      center={centro}
      zoom={16}
      zoomControl={false}
      attributionControl
      className="h-full w-full"
      // El mapa es escenario, no herramienta: sin scroll-zoom que robe el gesto.
      scrollWheelZoom={false}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        maxZoom={20}
      />
      <Marker position={centro} icon={iconoAvatar(personaje)} />
      <AjustarVista centro={centro} />
    </MapContainer>
  );
}
