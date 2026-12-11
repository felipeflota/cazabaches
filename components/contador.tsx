"use client";

import { useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
} from "motion/react";

/** Número que cuenta hacia arriba. Ver DESIGN.md §6. */
export function Contador({
  valor,
  duracion = 0.9,
  className,
}: {
  valor: number;
  duracion?: number;
  className?: string;
}) {
  const reducido = useReducedMotion();
  const mv = useMotionValue(reducido ? valor : 0);
  const texto = useTransform(mv, (v) => Math.round(v).toLocaleString("es-MX"));

  useEffect(() => {
    if (reducido) {
      mv.set(valor);
      return;
    }
    const control = animate(mv, valor, { duration: duracion, ease: "easeOut" });
    return () => control.stop();
  }, [valor, duracion, mv, reducido]);

  return <motion.span className={className}>{texto}</motion.span>;
}
