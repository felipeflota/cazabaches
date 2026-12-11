"use client";

import { motion, useReducedMotion } from "motion/react";
import { Boton } from "@/components/ui/boton";
import { PersonajeArt } from "@/components/personaje-art";
import type { PersonajeId } from "@/lib/personajes";

/** Pide la ubicación con la cara del personaje, no con un diálogo frío. */
export function PermisoUbicacion({
  personaje,
  cargando,
  onAceptar,
  onSaltar,
}: {
  personaje: PersonajeId;
  cargando: boolean;
  onAceptar: () => void;
  onSaltar: () => void;
}) {
  const reducido = useReducedMotion();

  return (
    <div className="flex h-dvh w-full flex-col justify-between px-6 pt-safe pb-safe">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <motion.div
          className="h-56 w-40"
          initial={reducido ? false : { y: 20, opacity: 0 }}
          animate={
            reducido
              ? { opacity: 1 }
              : { y: [0, -8, 0], opacity: 1 }
          }
          transition={
            reducido
              ? { duration: 0.2 }
              : { y: { duration: 2.6, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.4 } }
          }
        >
          <PersonajeArt id={personaje} className="h-full w-full" />
        </motion.div>

        <div className="space-y-3">
          <h1 className="titulo text-4xl text-texto">
            ¿Me dejas
            <br />
            ver tu calle?
          </h1>
          <p className="mx-auto max-w-[20rem] text-base text-secundario">
            Necesito tu ubicación para encender el radar y mostrarte los
            problemas que tienes a la vuelta.
          </p>
        </div>

        <div className="w-full max-w-[20rem] rounded-[20px] bg-superficie p-4 text-left">
          <p className="text-sm text-secundario">
            Tu ubicación se queda en tu teléfono. Solo se guarda el punto exacto
            de los reportes que tú decidas levantar.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 pb-2">
        <div className="hazard mb-3 h-2 w-full rounded-full" />
        <Boton className="w-full" onClick={onAceptar} disabled={cargando}>
          {cargando ? "Buscándote…" : "Encender el radar"}
        </Boton>
        <Boton variante="fantasma" tamano="medio" onClick={onSaltar}>
          Ahora no, muéstrame la CDMX
        </Boton>
      </div>
    </div>
  );
}
