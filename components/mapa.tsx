"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import "leaflet/dist/leaflet.css";
import { PersonajeArt } from "@/components/personaje-art";
import { RadarSweep, type GeometriaRadar } from "@/components/radar-sweep";
import type { PersonajeId } from "@/lib/personajes";
import {
  ANILLOS,
  RADIO_RADAR,
  colorGravedad,
  coordDe,
  type Reporte,
} from "@/lib/reportes";
import { distancia, lerp, rumbo, type Coord } from "@/lib/geo";

const ZOOM = 16;

function iconoAvatar(id: PersonajeId) {
  const svg = renderToStaticMarkup(<PersonajeArt id={id} className="h-full w-full" />);
  return L.divIcon({
    className: "",
    html: `<div class="cazabaches-avatar">
             <div class="cazabaches-avatar__halo"></div>
             <div class="cazabaches-avatar__art">${svg}</div>
           </div>`,
    iconSize: [56, 56],
    iconAnchor: [28, 50],
  });
}

/** Cono de obra como pin, teñido por gravedad. */
function iconoPin(r: Reporte, nuevo: boolean) {
  const color = colorGravedad(r);
  return L.divIcon({
    className: "",
    html: `<div class="pin ${nuevo ? "pin--cae" : ""}" style="--pin-color:${color}">
             <div class="pin__pulso"></div>
             <div class="pin__art">
               <svg viewBox="0 0 36 44" width="36" height="44">
                 <ellipse cx="18" cy="40" rx="9" ry="3" fill="rgba(0,0,0,.55)"/>
                 <path d="M18 4 29 34H7z" fill="${color}"/>
                 <path d="M12.5 22h11l1.6 5H10.9z" fill="#F2F3EF" opacity=".92"/>
                 <path d="M15 13h6l1.1 5h-8.2z" fill="#F2F3EF" opacity=".92"/>
                 <rect x="5" y="32" width="26" height="5" rx="2.5" fill="${color}"/>
               </svg>
             </div>
           </div>`,
    iconSize: [36, 44],
    iconAnchor: [18, 40],
  });
}

/** Mi personaje: se desliza entre lecturas del GPS en vez de brincar. */
function MarcadorYo({ personaje, destino }: { personaje: PersonajeId; destino: Coord }) {
  const markerRef = useRef<L.Marker>(null);
  const mostrado = useRef<Coord>(destino);
  const objetivo = useRef<Coord>(destino);
  objetivo.current = destino;

  const icono = useMemo(() => iconoAvatar(personaje), [personaje]);

  useEffect(() => {
    let raf = 0;
    let vivo = true;
    const paso = () => {
      if (!vivo) return;
      const m = mostrado.current;
      const o = objetivo.current;
      // Interpolación suave; si el salto es enorme (GPS frío), teletransporta.
      const salto = distancia(m, o);
      const t = salto > 400 ? 1 : 0.12;
      mostrado.current = { lat: lerp(m.lat, o.lat, t), lng: lerp(m.lng, o.lng, t) };
      markerRef.current?.setLatLng([mostrado.current.lat, mostrado.current.lng]);
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <Marker
      ref={markerRef}
      position={[mostrado.current.lat, mostrado.current.lng]}
      icon={icono}
      zIndexOffset={1000}
      interactive={false}
    />
  );
}

function Escena({
  personaje,
  centro,
  reportes,
  nuevos,
  onSeleccionar,
}: {
  personaje: PersonajeId;
  centro: Coord;
  reportes: Reporte[];
  nuevos: Set<string>;
  onSeleccionar: (r: Reporte) => void;
}) {
  const map = useMap();
  const [siguiendo, setSiguiendo] = useState(true);
  const markers = useRef(new Map<string, L.Marker>());
  const anguloPrevio = useRef(0);
  const centroRef = useRef(centro);
  centroRef.current = centro;

  // El mapa sigue al personaje hasta que el usuario arrastra.
  useMapEvents({
    dragstart: () => setSiguiendo(false),
  });

  useEffect(() => {
    if (siguiendo) map.panTo([centro.lat, centro.lng], { animate: true, duration: 0.6 });
  }, [map, siguiendo, centro.lat, centro.lng]);

  const recentrar = useCallback(() => {
    setSiguiendo(true);
    map.flyTo([centroRef.current.lat, centroRef.current.lng], ZOOM, { duration: 0.8 });
  }, [map]);

  // Geometría del radar, recalculada en cada cuadro desde la proyección viva.
  const geometria = useCallback((): GeometriaRadar | null => {
    const c = centroRef.current;
    const punto = map.latLngToContainerPoint([c.lat, c.lng]);
    const metrosAPx = (m: number) => {
      const p = map.latLngToContainerPoint([c.lat + m / 111_320, c.lng]);
      return Math.abs(punto.y - p.y);
    };
    const radios = ANILLOS.map(metrosAPx);
    const radioMax = radios[radios.length - 1];
    if (!Number.isFinite(radioMax) || radioMax <= 0) return null;
    return { centro: { x: punto.x, y: punto.y }, radios, radioMax };
  }, [map]);

  // Reportes dentro del alcance, con su rumbo, para el ping del barrido.
  const enRango = useMemo(
    () =>
      reportes
        .map((r) => ({
          id: r.id,
          dist: distancia(centro, coordDe(r)),
          rumbo: rumbo(centro, coordDe(r)),
        }))
        .filter((r) => r.dist <= RADIO_RADAR),
    [reportes, centro],
  );
  const enRangoRef = useRef(enRango);
  enRangoRef.current = enRango;

  const alBarrer = useCallback((angulo: number) => {
    const previo = anguloPrevio.current;
    anguloPrevio.current = angulo;
    const dioVuelta = angulo < previo;

    for (const r of enRangoRef.current) {
      const cruzo = dioVuelta
        ? r.rumbo > previo || r.rumbo <= angulo
        : r.rumbo > previo && r.rumbo <= angulo;
      if (!cruzo) continue;

      const el = markers.current.get(r.id)?.getElement()?.firstElementChild;
      if (!el) continue;
      el.classList.remove("pin--ping");
      void (el as HTMLElement).offsetWidth; // reinicia la animación
      el.classList.add("pin--ping");
    }
  }, []);

  return (
    <>
      <RadarSweep obtener={geometria} onAngulo={alBarrer} />

      {reportes.map((r) => {
        const fuera = distancia(centro, coordDe(r)) > RADIO_RADAR;
        return (
          <Marker
            key={r.id}
            position={[r.lat, r.lng]}
            icon={iconoPin(r, nuevos.has(r.id))}
            ref={(m) => {
              if (m) {
                markers.current.set(r.id, m);
                const el = m.getElement()?.firstElementChild;
                if (el) el.classList.toggle("pin--fuera", fuera);
              } else {
                markers.current.delete(r.id);
              }
            }}
            eventHandlers={{ click: () => onSeleccionar(r) }}
          />
        );
      })}

      <MarcadorYo personaje={personaje} destino={centro} />

      {!siguiendo && (
        <button
          type="button"
          onClick={recentrar}
          className="boton-maquina absolute top-1/2 right-4 z-[500] flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-superficie text-senal"
          aria-label="Recentrar en mi ubicación"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="7" />
            <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
            <path d="M12 1v3M12 20v3M1 12h3M20 12h3" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </>
  );
}

export default function Mapa({
  personaje,
  centro,
  reportes,
  nuevos,
  onSeleccionar,
}: {
  personaje: PersonajeId;
  centro: Coord;
  reportes: Reporte[];
  nuevos: Set<string>;
  onSeleccionar: (r: Reporte) => void;
}) {
  return (
    <MapContainer
      center={[centro.lat, centro.lng]}
      zoom={ZOOM}
      zoomControl={false}
      className="h-full w-full"
      scrollWheelZoom={false}
    >
      {/* OSM sin API key. El tono oscuro lo pone un filtro CSS sobre el
          pane de tiles, para no teñir pins, personaje ni radar. */}
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
        maxZoom={19}
      />
      <Escena
        personaje={personaje}
        centro={centro}
        reportes={reportes}
        nuevos={nuevos}
        onSeleccionar={onSeleccionar}
      />
    </MapContainer>
  );
}
