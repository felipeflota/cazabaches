"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Boton } from "@/components/ui/boton";
import {
  ETIQUETA_CATEGORIA,
  ETIQUETA_ESTADO,
  colorGravedad,
  type Reporte,
} from "@/lib/reportes";
import { diasEsperando } from "@/lib/gamificacion";
import { formatearDistancia } from "@/lib/geo";

function Gravedad({ nivel, color }: { nivel: number; color: string }) {
  return (
    <div className="flex items-center gap-1" aria-label={`Gravedad ${nivel} de 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="h-2 w-5 rounded-full"
          style={{ background: i <= nivel ? color : "rgba(255,255,255,.12)" }}
        />
      ))}
    </div>
  );
}

export function HojaDetalle({
  reporte,
  distancia,
  onCerrar,
}: {
  reporte: Reporte | null;
  distancia: number | null;
  onCerrar: () => void;
}) {
  const reducido = useReducedMotion();
  const color = reporte ? colorGravedad(reporte) : "#FFD60A";
  const dias = reporte ? diasEsperando(reporte.created_at) : 0;

  return (
    <AnimatePresence>
      {reporte && (
        <>
          <motion.div
            className="absolute inset-0 z-[700] bg-asfalto/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCerrar}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={reporte.title}
            className="absolute inset-x-0 bottom-0 z-[800] overflow-hidden rounded-t-[20px] bg-superficie pb-safe"
            initial={reducido ? { opacity: 0 } : { y: "100%" }}
            animate={reducido ? { opacity: 1 } : { y: 0 }}
            exit={reducido ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
          >
            <div className="h-1.5 w-full" style={{ background: color }} />

            {/* Foto */}
            <div className="relative h-44 w-full overflow-hidden bg-asfalto">
              {reporte.photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={reporte.photo_url}
                  alt={reporte.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2">
                  <div className="hazard h-2 w-24 rounded-full opacity-60" />
                  <p className="font-mono text-xs text-secundario">sin foto</p>
                </div>
              )}
              <button
                type="button"
                onClick={onCerrar}
                aria-label="Cerrar"
                className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-asfalto/80 text-texto backdrop-blur"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 px-5 pt-4 pb-5">
              <div className="flex items-center gap-2">
                <span
                  className="rounded-full px-2.5 py-1 font-mono text-[11px] font-bold text-asfalto"
                  style={{ background: color }}
                >
                  {ETIQUETA_CATEGORIA[reporte.category] ?? reporte.category}
                </span>
                <span className="font-mono text-[11px] text-secundario">
                  {ETIQUETA_ESTADO[reporte.status]}
                </span>
              </div>

              <h2 className="titulo text-2xl text-texto">{reporte.title}</h2>

              {reporte.description && (
                <p className="text-sm text-secundario">{reporte.description}</p>
              )}

              <div className="lane w-full" />

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <p className="font-mono text-xl text-senal">
                    {dias}
                  </p>
                  <p className="text-[11px] text-secundario">
                    {dias === 1 ? "día esperando" : "días esperando"}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xl text-texto">
                    {distancia !== null ? formatearDistancia(distancia) : "—"}
                  </p>
                  <p className="text-[11px] text-secundario">de ti</p>
                </div>
                <div>
                  <p className="font-mono text-xl text-chaleco">
                    {reporte.votes_count}
                  </p>
                  <p className="text-[11px] text-secundario">apoyos</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] text-secundario">Gravedad</p>
                <Gravedad nivel={reporte.severity} color={color} />
              </div>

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
