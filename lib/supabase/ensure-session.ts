"use client";

import type { Session } from "@supabase/supabase-js";
import { createClient } from "./client";

let enCurso: Promise<Session | null> | null = null;

/**
 * Intenta abrir una sesión anónima para quien solo viene a ver el radar.
 *
 * No pasa nada si el proyecto tiene las sesiones anónimas apagadas: leer el
 * radar funciona con el rol `anon` de la publishable key, porque la política
 * de SELECT de `reports` lo permite. Reportar sí exige cuenta real, y eso lo
 * resuelve la hoja de login al enviar.
 */
export function ensureSession(): Promise<Session | null> {
  enCurso ??= (async () => {
    const supabase = createClient();

    const { data } = await supabase.auth.getSession();
    if (data.session) return data.session;

    const { data: anon, error } = await supabase.auth.signInAnonymously();
    if (error) {
      if (error.code !== "anonymous_provider_disabled") {
        console.warn("[cazabaches] sin sesión anónima:", error.message);
      }
      enCurso = null;
      return null;
    }
    return anon.session;
  })();

  return enCurso;
}
