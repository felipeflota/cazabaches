"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type Mapa from "@/components/mapa";

const MapaDinamico = dynamic(() => import("@/components/mapa"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-asfalto">
      <p className="font-mono text-sm text-secundario">Encendiendo el radar…</p>
    </div>
  ),
});

export function MapaCliente(props: ComponentProps<typeof Mapa>) {
  return <MapaDinamico {...props} />;
}
