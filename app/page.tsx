"use client";

import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { Onboarding } from "@/components/onboarding";
import { PermisoUbicacion } from "@/components/permiso-ubicacion";
import { Home } from "@/components/home";
import { useUbicacion } from "@/lib/use-ubicacion";
import { BARRANCA } from "@/lib/geo";
import {
  guardarPersonaje,
  leerPersonaje,
  type PersonajeId,
} from "@/lib/personajes";

export default function Page() {
  const [personaje, setPersonaje] = useState<PersonajeId | null>(null);
  const [listo, setListo] = useState(false);
  const { estado, coord, pedir, rechazar } = useUbicacion();

  useEffect(() => {
    setPersonaje(leerPersonaje());
    setListo(true);
  }, []);

  function elegir(id: PersonajeId) {
    guardarPersonaje(id);
    setPersonaje(id);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.7 },
        colors: ["#FFD60A", "#FF6B1A", "#2EE59D", "#F5F5F0"],
        disableForReducedMotion: true,
      });
    }
  }

  if (!listo) return <div className="h-dvh w-full bg-asfalto" />;

  // 1. Elige personaje
  if (!personaje) return <Onboarding onListo={elegir} />;

  // 2. Pide la ubicación (si la niega, seguimos con la CDMX de todos modos)
  if (estado === "inicial" || estado === "pidiendo") {
    return (
      <PermisoUbicacion
        personaje={personaje}
        cargando={estado === "pidiendo"}
        onAceptar={pedir}
        onSaltar={rechazar}
      />
    );
  }

  // 3. El radar
  return (
    <Home
      personaje={personaje}
      centro={coord ?? BARRANCA}
      ubicacionReal={estado === "activa" && coord !== null}
    />
  );
}
