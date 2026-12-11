"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { createClient } from "./supabase/client";
import { CAMPOS, RADIO_RADAR, type Reporte } from "./reportes";
import { distancia, type Coord } from "./geo";

/**
 * Carga los reportes y se queda escuchando INSERT/UPDATE en vivo.
 * Los que llegan nuevos quedan marcados para que caigan del cielo una vez.
 */
export function useReportes(centro: Coord | null) {
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [nuevos, setNuevos] = useState<Set<string>>(new Set());
  const [aviso, setAviso] = useState<string | null>(null);
  const centroRef = useRef(centro);
  centroRef.current = centro;

  const avisar = useCallback((texto: string) => {
    setAviso(texto);
    window.setTimeout(() => setAviso(null), 3500);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    let vivo = true;

    void (async () => {
      const { data, error } = await supabase
        .from("reports")
        .select(CAMPOS)
        .order("created_at", { ascending: false })
        .limit(500);

      if (error) {
        console.error("[cazabaches] no se pudieron cargar los reportes:", error.message);
        return;
      }
      if (vivo && data) setReportes(data as Reporte[]);
    })();

    const canal = supabase
      .channel("radar-reports")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "reports" },
        (payload: RealtimePostgresChangesPayload<Reporte>) => {
          const r = payload.new as Reporte;
          if (!r?.id) return;

          setReportes((prev) =>
            prev.some((p) => p.id === r.id) ? prev : [r, ...prev],
          );
          setNuevos((prev) => new Set(prev).add(r.id));

          const c = centroRef.current;
          const cerca = c ? distancia(c, { lat: r.lat, lng: r.lng }) <= RADIO_RADAR : false;
          avisar(cerca ? "¡Nuevo reporte cerca!" : "Nuevo reporte en la ciudad");
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "reports" },
        (payload: RealtimePostgresChangesPayload<Reporte>) => {
          const r = payload.new as Reporte;
          if (!r?.id) return;
          setReportes((prev) => prev.map((p) => (p.id === r.id ? r : p)));
        },
      )
      .subscribe();

    return () => {
      vivo = false;
      void supabase.removeChannel(canal);
    };
  }, [avisar]);

  return { reportes, nuevos, aviso };
}
