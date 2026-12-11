"use client";

import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { Onboarding } from "@/components/onboarding";
import { Home } from "@/components/home";
import {
  guardarPersonaje,
  leerPersonaje,
  type PersonajeId,
} from "@/lib/personajes";

export default function Page() {
  const [personaje, setPersonaje] = useState<PersonajeId | null>(null);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    setPersonaje(leerPersonaje());
    setListo(true);
  }, []);

  function elegir(id: PersonajeId) {
    guardarPersonaje(id);
    setPersonaje(id);

    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reducido) {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.7 },
        colors: ["#FFD60A", "#FF6B1A", "#2EE59D", "#F5F5F0"],
        disableForReducedMotion: true,
      });
    }
  }

  // Evita el parpadeo entre onboarding y home antes de leer localStorage.
  if (!listo) return <div className="h-dvh w-full bg-asfalto" />;

  return personaje ? (
    <Home personaje={personaje} />
  ) : (
    <Onboarding onListo={elegir} />
  );
}
