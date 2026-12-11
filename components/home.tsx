"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { MapaCliente } from "@/components/mapa-cliente";
import { BarraXp } from "@/components/barra-xp";
import { HojaDetalle } from "@/components/hoja-detalle";
import { ToastNuevo } from "@/components/toast-nuevo";
import { Wordmark } from "@/components/wordmark";
import { useSesion } from "@/lib/use-sesion";
import { salir } from "@/lib/auth";
import { useReportes } from "@/lib/use-reportes";
import { RADIO_RADAR, coordDe, type Reporte } from "@/lib/reportes";
import { distancia, type Coord } from "@/lib/geo";
import { olvidarPersonaje, type PersonajeId } from "@/lib/personajes";
import { haptic } from "@/lib/utils";

export function Home({
  personaje,
  centro,
  ubicacionReal,
}: {
  personaje: PersonajeId;
  centro: Coord;
  ubicacionReal: boolean;
}) {
  const [abierto, setAbierto] = useState<Reporte | null>(null);
  const reducido = useReducedMotion();
  const { reportes, nuevos, aviso } = useReportes(centro);
  const { anonimo, perfil, refrescar } = useSesion(personaje);

  const cerca = useMemo(
    () => reportes.filter((r) => distancia(centro, coordDe(r)) <= RADIO_RADAR).length,
    [reportes, centro],
  );

  return (
    <div className="relative h-dvh w-full overflow-hidden">
      <div className="absolute inset-0">
        <MapaCliente
          personaje={personaje}
          centro={centro}
          reportes={reportes}
          nuevos={nuevos}
          onSeleccionar={(r) => {
            haptic();
            setAbierto(r);
          }}
        />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[600] h-48 bg-gradient-to-b from-asfalto via-asfalto/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[600] h-52 bg-gradient-to-t from-asfalto via-asfalto/75 to-transparent" />

      <header className="pointer-events-none absolute inset-x-0 top-0 z-[650] flex flex-col gap-3 px-4 pt-safe">
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => {
              haptic();
              olvidarPersonaje();
              window.location.assign("/");
            }}
            aria-label="Volver al inicio y cambiar de personaje"
            className="pointer-events-auto"
          >
            <Wordmark className="text-2xl text-texto" />
          </button>
          <span className="font-mono text-[11px] text-secundario">
            {ubicacionReal ? "EN VIVO" : "CDMX"}
          </span>
        </div>
        <BarraXp
          personaje={perfil?.character ?? personaje}
          xp={perfil?.xp ?? 0}
          anonimo={anonimo}
          onSalir={async () => {
            await salir();
            await refrescar();
          }}
        />
        <p className="max-w-[22rem] text-[13px] leading-snug text-secundario">
          <span className="font-mono text-senal">{cerca}</span> problemas a menos
          de {RADIO_RADAR} m de ti. Tócalos para verlos.
        </p>
      </header>

      <div className="absolute inset-x-0 bottom-0 z-[650] flex flex-col items-center gap-3 px-6 pb-safe">
        <div className="relative">
          {!reducido && (
            <motion.span
              aria-hidden
              className="absolute inset-0 -z-10 rounded-full bg-senal/40"
              animate={{ scale: [1, 1.45, 1], opacity: [0.55, 0, 0.55] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
          <Link
            href="/reportar"
            onClick={() => haptic(12)}
            className="boton-maquina titulo flex h-[72px] min-w-[15rem] items-center justify-center rounded-full bg-senal px-10 text-2xl text-asfalto outline-none focus-visible:ring-4 focus-visible:ring-senal/40"
          >
            ¡Repórtalo!
          </Link>
        </div>
        <p className="pb-2 font-mono text-[11px] text-secundario">
          {reportes.length} reportes en la ciudad
        </p>
      </div>

      <ToastNuevo mensaje={aviso} />
      <HojaDetalle
        reporte={abierto}
        distancia={abierto ? distancia(centro, coordDe(abierto)) : null}
        onCerrar={() => setAbierto(null)}
      />
    </div>
  );
}
