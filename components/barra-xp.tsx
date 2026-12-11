"use client";

import { motion, useReducedMotion } from "motion/react";
import { PersonajeArt } from "@/components/personaje-art";
import { Contador } from "@/components/contador";
import { nivelDesdeXp } from "@/lib/gamificacion";
import type { PersonajeId } from "@/lib/personajes";
import { haptic } from "@/lib/utils";

/** Barra superior: personaje, nivel, título y XP. Siempre visible. */
export function BarraXp({
  personaje,
  xp,
  anonimo,
  onSalir,
}: {
  personaje: PersonajeId;
  xp: number;
  anonimo?: boolean;
  onSalir?: () => void;
}) {
  const reducido = useReducedMotion();
  const n = nivelDesdeXp(xp);

  return (
    <div className="pointer-events-auto rounded-[20px] border border-white/10 bg-superficie/90 p-3 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-asfalto">
          <PersonajeArt
            id={personaje}
            className="absolute -bottom-1 left-1/2 h-16 w-16 -translate-x-1/2"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate text-sm font-semibold text-texto">{n.titulo}</p>
            <p className="shrink-0 font-mono text-xs text-secundario">
              <Contador valor={xp} className="text-senal" /> XP
            </p>
          </div>

          <div className="mt-1.5 flex items-center gap-2">
            <span className="font-mono text-[11px] text-secundario">NV {n.nivel}</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-asfalto">
              <motion.div
                className="h-full rounded-full bg-senal"
                initial={reducido ? false : { width: 0 }}
                animate={{ width: `${n.progreso * 100}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20, delay: 0.2 }}
              />
            </div>
          </div>
        </div>

        {!anonimo && onSalir && (
          <button
            type="button"
            onClick={() => { haptic(); onSalir(); }}
            aria-label="Cerrar sesión"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-secundario"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="M16 17l5-5-5-5M21 12H9" />
            </svg>
          </button>
        )}
      </div>

      <p className="mt-2 text-[11px] text-secundario">
        {anonimo ? (
          <>Estás de paso. <span className="text-chaleco">Reporta algo</span> para empezar a sumar.</>
        ) : n.siguiente ? (
          <>
            <span className="font-mono text-chaleco">{n.xpParaSubir} XP</span> para {n.siguiente.titulo}
          </>
        ) : (
          <span className="text-resuelto">Nivel máximo. La ciudad te debe una.</span>
        )}
      </p>
    </div>
  );
}
