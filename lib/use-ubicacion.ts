"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Coord } from "./geo";

export type EstadoUbicacion = "inicial" | "pidiendo" | "activa" | "negada";

/**
 * Sigue la ubicación del usuario con watchPosition.
 * Si la niega, el radar se centra en un punto por defecto y la app sigue.
 */
export function useUbicacion() {
  const [estado, setEstado] = useState<EstadoUbicacion>("inicial");
  const [coord, setCoord] = useState<Coord | null>(null);
  const watchId = useRef<number | null>(null);

  const detener = useCallback(() => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
  }, []);

  const pedir = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setEstado("negada");
      return;
    }
    setEstado("pidiendo");
    detener();

    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        setCoord({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setEstado("activa");
      },
      () => setEstado("negada"),
      { enableHighAccuracy: true, maximumAge: 5_000, timeout: 20_000 },
    );
  }, [detener]);

  useEffect(() => detener, [detener]);

  return { estado, coord, pedir, rechazar: () => setEstado("negada") };
}
