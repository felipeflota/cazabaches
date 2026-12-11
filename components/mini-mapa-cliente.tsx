"use client";

import dynamic from "next/dynamic";
import type { Coord } from "@/lib/geo";

const MiniMapa = dynamic(() => import("@/components/mini-mapa"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-asfalto">
      <p className="font-mono text-xs text-secundario">Ubicando…</p>
    </div>
  ),
});

export function MiniMapaCliente(props: { centro: Coord; onMover: (c: Coord) => void }) {
  return <MiniMapa {...props} />;
}
