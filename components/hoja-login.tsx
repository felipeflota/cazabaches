"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Boton } from "@/components/ui/boton";
import { PersonajeArt } from "@/components/personaje-art";
import { crearCuenta, entrar } from "@/lib/auth";
import type { PersonajeId } from "@/lib/personajes";
import { cn, haptic } from "@/lib/utils";

type Pestana = "crear" | "entrar";

const campo =
  "w-full rounded-2xl border border-white/10 bg-asfalto px-4 py-3 text-base text-texto outline-none placeholder:text-secundario focus:border-senal";

/** Login solo cuando hace falta: al enviar, no al entrar a la app. */
export function HojaLogin({
  abierta,
  personaje,
  onListo,
  onCerrar,
}: {
  abierta: boolean;
  personaje: PersonajeId;
  onListo: (userId: string) => void;
  onCerrar: () => void;
}) {
  const reducido = useReducedMotion();
  const [pestana, setPestana] = useState<Pestana>("crear");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setCargando(true);
    haptic();

    const r =
      pestana === "crear"
        ? await crearCuenta(email.trim(), password)
        : await entrar(email.trim(), password);

    setCargando(false);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    onListo(r.userId);
  }

  return (
    <AnimatePresence>
      {abierta && (
        <>
          <motion.div
            className="fixed inset-0 z-[900] bg-asfalto/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={cargando ? undefined : onCerrar}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Entrar a Cazabaches"
            className="fixed inset-x-0 bottom-0 z-[950] mx-auto w-full max-w-[430px] overflow-hidden rounded-t-[20px] bg-superficie pb-safe"
            initial={reducido ? { opacity: 0 } : { y: "100%" }}
            animate={reducido ? { opacity: 1 } : { y: 0 }}
            exit={reducido ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
          >
            <div className="hazard h-2 w-full" />

            <div className="px-5 pt-4 pb-5">
              <div className="flex items-center gap-3">
                <div className="h-24 w-16 shrink-0">
                  <PersonajeArt id={personaje} className="h-full w-full" />
                </div>
                <div>
                  <h2 className="titulo text-2xl text-texto">
                    Último paso
                  </h2>
                  <p className="mt-1 text-sm text-secundario">
                    Tu reporte ya está listo. Solo falta saber de quién es.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex gap-1 rounded-2xl bg-asfalto p-1">
                {(["crear", "entrar"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => { setPestana(p); setError(""); }}
                    aria-pressed={pestana === p}
                    className={cn(
                      "h-11 flex-1 rounded-xl text-sm font-semibold transition-colors",
                      pestana === p ? "bg-senal text-asfalto" : "text-secundario",
                    )}
                  >
                    {p === "crear" ? "Crear cuenta" : "Ya tengo cuenta"}
                  </button>
                ))}
              </div>

              <form onSubmit={enviar} className="mt-4 space-y-3">
                <div className="space-y-1.5">
                  <label htmlFor="email" className="text-[11px] text-secundario">Correo</label>
                  <input
                    id="email" type="email" required autoComplete="email"
                    value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com" className={campo}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="password" className="text-[11px] text-secundario">
                    Contraseña
                  </label>
                  <input
                    id="password" type="password" required minLength={6}
                    autoComplete={pestana === "crear" ? "new-password" : "current-password"}
                    value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="mínimo 6 caracteres" className={campo}
                  />
                </div>

                {error && (
                  <p role="alert" className="rounded-2xl bg-urgente/15 px-4 py-3 text-sm text-urgente">
                    {error}
                  </p>
                )}

                <Boton type="submit" className="w-full" disabled={cargando}>
                  {cargando
                    ? "Un segundo…"
                    : pestana === "crear"
                      ? "Crear cuenta y enviar"
                      : "Entrar y enviar"}
                </Boton>
                <Boton
                  type="button" variante="fantasma" tamano="medio"
                  className="w-full" disabled={cargando} onClick={onCerrar}
                >
                  Ahorita no
                </Boton>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
