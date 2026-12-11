"use client";

import { useEffect, useRef } from "react";

const VUELTA_MS = 4000;
const ARCO_ESTELA = Math.PI / 2; // 90° de cola
const PASOS_ESTELA = 90;

/**
 * Overlay del radar: anillos concéntricos + línea que barre 360° cada 4 s.
 *
 * La estela se dibuja UNA vez en un canvas fuera de pantalla y cada cuadro
 * solo se rota, así el barrido se mantiene a 60 fps en celular. El canvas no
 * recibe eventos, así que el mapa sigue siendo arrastrable debajo.
 */
export type GeometriaRadar = {
  centro: { x: number; y: number };
  radios: number[];
  radioMax: number;
};

export function RadarSweep({
  obtener,
  onAngulo,
}: {
  /** Se llama en cada cuadro: evita re-renders de React a 60 fps. */
  obtener: () => GeometriaRadar | null;
  onAngulo?: (angulo: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const estelaRef = useRef<HTMLCanvasElement | null>(null);
  const estelaRadio = useRef(0);
  const anguloCb = useRef(onAngulo);
  anguloCb.current = onAngulo;
  const obtenerRef = useRef(obtener);
  obtenerRef.current = obtener;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let vivo = true;

    function ajustarTamano() {
      const { clientWidth: w, clientHeight: h } = canvas!;
      if (canvas!.width !== w * dpr || canvas!.height !== h * dpr) {
        canvas!.width = w * dpr;
        canvas!.height = h * dpr;
      }
    }

    function construirEstela(r: number) {
      const lienzo = document.createElement("canvas");
      const lado = Math.ceil(r * 2 * dpr);
      lienzo.width = lado;
      lienzo.height = lado;
      const c = lienzo.getContext("2d");
      if (!c) return lienzo;

      c.scale(dpr, dpr);
      c.translate(r, r);

      // La cola va quedando atrás del frente del barrido.
      for (let i = 0; i < PASOS_ESTELA; i++) {
        const t = i / PASOS_ESTELA;
        const desde = -ARCO_ESTELA * (t + 1 / PASOS_ESTELA);
        const hasta = -ARCO_ESTELA * t;
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, r, desde, hasta);
        c.closePath();
        c.fillStyle = `rgba(255, 214, 10, ${(1 - t) ** 2 * 0.3})`;
        c.fill();
      }

      // Frente de la línea, bien definido.
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(r, 0);
      c.strokeStyle = "rgba(255, 214, 10, 0.95)";
      c.lineWidth = 2;
      c.lineCap = "round";
      c.stroke();

      estelaRadio.current = r;
      return lienzo;
    }

    function dibujar(ahora: number) {
      if (!vivo) return;
      ajustarTamano();

      const geo = obtenerRef.current();
      const c = geo?.centro ?? null;
      const rs = geo?.radios ?? [];
      const rMax = geo?.radioMax ?? 0;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, canvas!.clientWidth, canvas!.clientHeight);

      if (!c || rMax <= 0) {
        raf = requestAnimationFrame(dibujar);
        return;
      }

      // Anillos: 100 m, 300 m, 600 m
      for (const r of rs) {
        if (r <= 0) continue;
        ctx!.beginPath();
        ctx!.arc(c.x, c.y, r, 0, Math.PI * 2);
        ctx!.strokeStyle = "rgba(255, 214, 10, 0.16)";
        ctx!.lineWidth = 1;
        ctx!.stroke();
      }

      // Cruz tenue en el centro
      ctx!.beginPath();
      ctx!.moveTo(c.x - rMax, c.y);
      ctx!.lineTo(c.x + rMax, c.y);
      ctx!.moveTo(c.x, c.y - rMax);
      ctx!.lineTo(c.x, c.y + rMax);
      ctx!.strokeStyle = "rgba(255, 214, 10, 0.07)";
      ctx!.lineWidth = 1;
      ctx!.stroke();

      if (Math.abs(estelaRadio.current - rMax) > 1) {
        estelaRef.current = construirEstela(rMax);
      }

      const angulo = reducido ? 0 : ((ahora % VUELTA_MS) / VUELTA_MS) * Math.PI * 2;
      anguloCb.current?.(angulo);

      const estela = estelaRef.current;
      if (estela && !reducido) {
        ctx!.save();
        ctx!.translate(c.x, c.y);
        ctx!.rotate(angulo - Math.PI / 2); // 0 = norte
        ctx!.drawImage(estela, -rMax, -rMax, rMax * 2, rMax * 2);
        ctx!.restore();
      }

      raf = requestAnimationFrame(dibujar);
    }

    raf = requestAnimationFrame(dibujar);
    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[450] h-full w-full"
    />
  );
}
