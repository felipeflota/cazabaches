"use client";

import dynamic from "next/dynamic";
import type { PersonajeId } from "@/lib/personajes";

const Mapa = dynamic(() => import("@/components/mapa"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-asfalto">
      <p className="font-mono text-sm text-secundario">Cargando la ciudad…</p>
    </div>
  ),
});

export function MapaCliente({
  personaje,
  centro,
}: {
  personaje: PersonajeId;
  centro?: [number, number];
}) {
  return <Mapa personaje={personaje} centro={centro} />;
}
