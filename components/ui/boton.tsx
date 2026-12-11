"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, haptic } from "@/lib/utils";

const botonVariants = cva(
  "boton-maquina inline-flex items-center justify-center gap-2 rounded-2xl font-semibold select-none outline-none focus-visible:ring-2 focus-visible:ring-senal focus-visible:ring-offset-2 focus-visible:ring-offset-asfalto disabled:opacity-50",
  {
    variants: {
      variante: {
        senal: "bg-senal text-asfalto",
        chaleco: "bg-chaleco text-asfalto",
        superficie: "bg-superficie text-texto border border-white/10",
        fantasma: "bg-transparent text-secundario shadow-none",
      },
      tamano: {
        // Zona del pulgar: 56px. Nunca menos de 48px.
        grande: "h-14 px-7 text-lg",
        medio: "h-12 px-5 text-base",
      },
    },
    defaultVariants: { variante: "senal", tamano: "grande" },
  },
);

type BotonProps = React.ComponentProps<"button"> &
  VariantProps<typeof botonVariants> & { vibrar?: boolean };

export function Boton({
  className,
  variante,
  tamano,
  vibrar = true,
  onClick,
  ...props
}: BotonProps) {
  const reducido = useReducedMotion();

  return (
    <motion.button
      whileTap={reducido ? undefined : { scale: 0.94 }}
      transition={{ type: "spring", stiffness: 600, damping: 22 }}
      className={cn(botonVariants({ variante, tamano }), className)}
      onClick={(e) => {
        if (vibrar) haptic();
        onClick?.(e);
      }}
      {...(props as React.ComponentProps<typeof motion.button>)}
    />
  );
}
