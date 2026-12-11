"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { MapaCliente } from "@/components/mapa-cliente";
import { BarraXp } from "@/components/barra-xp";
import { HojaReporte } from "@/components/hoja-reporte";
import { Wordmark } from "@/components/wordmark";
import { ensureSession } from "@/lib/supabase/ensure-session";
import type { PersonajeId } from "@/lib/personajes";
import { haptic } from "@/lib/utils";

export function Home({ personaje }: { personaje: PersonajeId }) {
  const [hoja, setHoja] = useState(false);
  const reducido = useReducedMotion();

  // Sesión anónima en cuanto entras: nadie se registra para reportar un bache.
  useEffect(() => {
    void ensureSession();
  }, []);

  return (
    <div className="relative h-dvh w-full overflow-hidden">
      <div className="absolute inset-0">
        <MapaCliente personaje={personaje} />
      </div>

      {/* Degradado para que el texto se lea sobre el mapa */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-asfalto via-asfalto/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-asfalto via-asfalto/70 to-transparent" />

      {/* Barra superior */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col gap-3 px-4 pt-safe">
        <div className="flex items-center justify-between pt-1">
          <Wordmark className="text-2xl text-texto" />
          <span className="font-mono text-[11px] text-secundario">CDMX</span>
        </div>
        <BarraXp personaje={personaje} xp={0} />

        {/* Qué es esto, en 3 segundos */}
        <p className="pointer-events-none max-w-[22rem] text-[13px] leading-snug text-secundario">
          Foto al bache{" "}
          <span className="font-mono text-senal">→</span> cae en el mapa{" "}
          <span className="font-mono text-senal">→</span> los vecinos lo apoyan{" "}
          <span className="font-mono text-senal">→</span> sube de nivel tu ciudad.
        </p>
      </header>

      {/* Estado vacío: todavía no hay reportes */}
      <div className="pointer-events-none absolute inset-x-0 bottom-44 z-10 px-6 text-center">
        <p className="titulo text-xl text-texto/80">
          Tu calle está perfecta…
        </p>
        <p className="font-mono text-xs text-secundario">por ahora</p>
      </div>

      {/* CTA en zona del pulgar */}
      <div className="absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-3 px-6 pb-safe">
        <div className="relative">
          {!reducido && (
            <motion.span
              aria-hidden
              className="absolute inset-0 -z-10 rounded-full bg-senal/40"
              animate={{ scale: [1, 1.45, 1], opacity: [0.55, 0, 0.55] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
          <motion.button
            type="button"
            onClick={() => {
              haptic(12);
              setHoja(true);
            }}
            whileTap={reducido ? undefined : { scale: 0.93 }}
            transition={{ type: "spring", stiffness: 600, damping: 22 }}
            className="boton-maquina titulo flex h-[72px] min-w-[15rem] items-center justify-center rounded-full bg-senal px-10 text-2xl text-asfalto outline-none focus-visible:ring-4 focus-visible:ring-senal/40"
          >
            ¡Repórtalo!
          </motion.button>
        </div>
        <p className="pb-2 font-mono text-[11px] text-secundario">
          0 reportes en tu colonia
        </p>
      </div>

      <HojaReporte abierta={hoja} onCerrar={() => setHoja(false)} />
    </div>
  );
}
