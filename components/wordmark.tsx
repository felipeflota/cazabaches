"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/** CAZABACHES en Archivo Black; "BACHES" subrayado por franjas de precaución. */
export function Wordmark({
  className,
  animado = false,
}: {
  className?: string;
  animado?: boolean;
}) {
  const reducido = useReducedMotion();
  const anima = animado && !reducido;

  return (
    <div className={cn("inline-flex items-end", className)}>
      <span className="titulo leading-none">CAZA</span>
      <span className="relative inline-block">
        <span className="titulo leading-none">BACHES</span>
        <motion.span
          aria-hidden
          className="hazard absolute -bottom-[0.18em] left-0 h-[0.16em] w-full rounded-full"
          initial={anima ? { scaleX: 0 } : false}
          animate={anima ? { scaleX: 1 } : undefined}
          transition={{ delay: 0.35, type: "spring", stiffness: 180, damping: 18 }}
          style={{ transformOrigin: "left" }}
        />
      </span>
    </div>
  );
}
