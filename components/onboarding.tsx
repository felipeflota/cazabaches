"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Boton } from "@/components/ui/boton";
import { Wordmark } from "@/components/wordmark";
import { PersonajeArt } from "@/components/personaje-art";
import { PERSONAJES, type PersonajeId } from "@/lib/personajes";
import { cn, haptic } from "@/lib/utils";

const deslizar = {
  inicial: (dir: number) => ({ x: dir * 40, opacity: 0 }),
  centro: { x: 0, opacity: 1 },
  salida: (dir: number) => ({ x: dir * -40, opacity: 0 }),
};

export function Onboarding({ onListo }: { onListo: (id: PersonajeId) => void }) {
  const [paso, setPaso] = useState<0 | 1>(0);
  const [elegido, setElegido] = useState<PersonajeId | null>(null);
  const reducido = useReducedMotion();

  const transicion = reducido
    ? { duration: 0.15 }
    : { type: "spring" as const, stiffness: 320, damping: 32 };

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden">
      <AnimatePresence mode="wait" custom={1}>
        {paso === 0 ? (
          <motion.section
            key="bienvenida"
            custom={1}
            variants={deslizar}
            initial="inicial"
            animate="centro"
            exit="salida"
            transition={transicion}
            className="flex flex-1 flex-col justify-between px-6 pt-safe pb-safe"
          >
            <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
              <motion.div
                initial={reducido ? false : { y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
              >
                <Wordmark animado className="text-6xl text-texto" />
              </motion.div>

              <motion.p
                initial={reducido ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="max-w-[20rem] text-lg text-secundario"
              >
                Tu ciudad está llena de baches, fugas y focos fundidos.
                <br />
                <span className="text-texto">Sal a cazarlos.</span>
              </motion.p>

              <motion.div
                initial={reducido ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="flex w-full max-w-[20rem] flex-col gap-2"
              >
                {[
                  "Tomas foto del problema",
                  "Cae un pin en el mapa de tu colonia",
                  "Los vecinos lo apoyan y subes de nivel",
                ].map((linea, i) => (
                  <div
                    key={linea}
                    className="flex items-center gap-3 rounded-2xl bg-superficie px-4 py-3 text-left"
                  >
                    <span className="font-mono text-sm text-senal">0{i + 1}</span>
                    <span className="text-sm text-texto">{linea}</span>
                  </div>
                ))}
              </motion.div>
            </div>

            <div className="pb-2">
              <div className="hazard mb-5 h-2 w-full rounded-full" />
              <Boton
                className="w-full"
                onClick={() => setPaso(1)}
                aria-label="Empezar"
              >
                Empezar
              </Boton>
            </div>
          </motion.section>
        ) : (
          <motion.section
            key="personaje"
            custom={1}
            variants={deslizar}
            initial="inicial"
            animate="centro"
            exit="salida"
            transition={transicion}
            className="flex flex-1 flex-col px-6 pt-safe pb-safe"
          >
            <header className="pt-4 pb-5">
              <h1 className="titulo text-4xl text-texto">
                Elige tu
                <br />
                cuadrilla
              </h1>
              <p className="mt-2 text-sm text-secundario">
                Será tu avatar en el mapa. Puedes cambiarlo después.
              </p>
            </header>

            <div className="flex flex-1 flex-col gap-4">
              {PERSONAJES.map((p) => {
                const activo = elegido === p.id;
                return (
                  <motion.button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      haptic();
                      setElegido(p.id);
                    }}
                    whileTap={reducido ? undefined : { scale: 0.97 }}
                    animate={
                      reducido ? undefined : { scale: activo ? 1.02 : 1 }
                    }
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                    aria-pressed={activo}
                    className={cn(
                      "relative flex min-h-[9.5rem] items-center gap-4 overflow-hidden rounded-[20px] border-2 bg-superficie p-4 text-left",
                      activo
                        ? "border-senal"
                        : "border-white/10",
                    )}
                  >
                    <div
                      className={cn(
                        "h-32 w-24 shrink-0 transition-opacity",
                        activo ? "opacity-100" : "opacity-70",
                      )}
                    >
                      <PersonajeArt id={p.id} className="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="titulo text-2xl text-texto">{p.nombre}</h2>
                      <p className="mt-1 text-sm text-secundario">
                        {p.descripcion}
                      </p>
                    </div>
                    <AnimatePresence>
                      {activo && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          transition={{ type: "spring", stiffness: 500, damping: 22 }}
                          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-senal font-mono text-sm font-bold text-asfalto"
                        >
                          ✓
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.button>
                );
              })}
            </div>

            <div className="pt-5 pb-2">
              <Boton
                className="w-full"
                disabled={!elegido}
                onClick={() => elegido && onListo(elegido)}
              >
                {elegido ? "¡A la obra!" : "Elige uno"}
              </Boton>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
