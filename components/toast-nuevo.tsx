"use client";

import { AnimatePresence, motion } from "motion/react";

export function ToastNuevo({ mensaje }: { mensaje: string | null }) {
  return (
    <AnimatePresence>
      {mensaje && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -24, opacity: 0 }}
          transition={{ type: "spring", stiffness: 360, damping: 28 }}
          className="pointer-events-none absolute inset-x-0 top-0 z-[900] flex justify-center px-4 pt-safe"
        >
          <div className="flex items-center gap-2 rounded-full border border-senal/40 bg-superficie/95 px-4 py-2.5 backdrop-blur">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-senal opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-senal" />
            </span>
            <span className="text-sm font-semibold text-texto">{mensaje}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
