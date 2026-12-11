"use client";

import { motion, useReducedMotion } from "motion/react";
import { PersonajeArt } from "@/components/personaje-art";
import { VisorObra } from "@/components/visor-obra";
import type { PersonajeId } from "@/lib/personajes";

function Lupa({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <circle cx="20" cy="20" r="13" fill="rgba(255,214,10,.18)" stroke="#FFD60A" strokeWidth="3" />
      <path d="M30 30 42 42" stroke="#C9CFD8" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/** La foto siendo analizada: línea amarilla que la recorre y el personaje con lupa. */
export function Escaneo({
  foto,
  personaje,
}: {
  foto: string;
  personaje: PersonajeId;
}) {
  const reducido = useReducedMotion();

  return (
    <div className="flex flex-col items-center gap-5">
      <VisorObra className="w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={foto} alt="Foto del reporte" className="h-60 w-full object-cover opacity-80" />
        <span className="escaneo__linea" aria-hidden />
      </VisorObra>

      <div className="flex items-center gap-3">
        <div className="relative h-20 w-14">
          <PersonajeArt id={personaje} className="h-full w-full" />
          <motion.div
            className="absolute -right-3 top-2 h-8 w-8"
            animate={reducido ? undefined : { rotate: [-12, 12, -12] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <Lupa className="h-full w-full" />
          </motion.div>
        </div>

        <p className="font-mono text-sm tracking-widest text-senal" role="status">
          ANALIZANDO<motion.span
            animate={reducido ? undefined : { opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          >…</motion.span>
        </p>
      </div>
    </div>
  );
}
