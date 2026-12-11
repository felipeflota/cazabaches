"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Boton } from "@/components/ui/boton";

/** Ilustración de estado vacío: cono de obra. */
function Cono({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <ellipse cx="50" cy="86" rx="34" ry="8" fill="#1C1E22" />
      <path d="M50 14 72 84H28z" fill="#FF6B1A" />
      <path d="M38 56h24l3 10H35z" fill="#F2F3EF" />
      <path d="M43 36h14l2 10H41z" fill="#F2F3EF" />
      <rect x="22" y="80" width="56" height="10" rx="5" fill="#FF6B1A" />
    </svg>
  );
}

/** Placeholder del flujo de reporte. Se sustituye por cámara + ubicación. */
export function HojaReporte({
  abierta,
  onCerrar,
}: {
  abierta: boolean;
  onCerrar: () => void;
}) {
  const reducido = useReducedMotion();

  return (
    <AnimatePresence>
      {abierta && (
        <>
          <motion.div
            className="absolute inset-0 z-40 bg-asfalto/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCerrar}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Nuevo reporte"
            className="absolute inset-x-0 bottom-0 z-50 overflow-hidden rounded-t-[20px] bg-superficie pb-safe"
            initial={reducido ? { opacity: 0 } : { y: "100%" }}
            animate={reducido ? { opacity: 1 } : { y: 0 }}
            exit={reducido ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
          >
            <div className="hazard h-2 w-full" />
            <div className="flex flex-col items-center gap-4 px-6 pt-6 pb-4 text-center">
              <Cono className="h-28 w-28" />
              <h2 className="titulo text-3xl text-texto">
                Aquí va<br />la cámara
              </h2>
              <p className="max-w-[20rem] text-sm text-secundario">
                Vas a tomar la foto, se marca tu ubicación y el pin cae en el
                mapa de tu colonia. Esta pantalla todavía está en obra.
              </p>
              <Boton variante="superficie" className="w-full" onClick={onCerrar}>
                Cerrar
              </Boton>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
