"use client";

import type { Session } from "@supabase/supabase-js";
import { createClient } from "./client";

let enCurso: Promise<Session | null> | null = null;

/**
 * Devuelve la sesión actual. Si no hay, abre una sesión anónima.
 * Nadie tiene que registrarse para reportar un bache.
 */
export function ensureSession(): Promise<Session | null> {
  enCurso ??= (async () => {
    const supabase = createClient();

    const { data } = await supabase.auth.getSession();
    if (data.session) return data.session;

    const { data: anon, error } = await supabase.auth.signInAnonymously();
    if (error) {
      console.error("[fixthis] no se pudo abrir sesión anónima:", error.message);
      enCurso = null;
      return null;
    }
    return anon.session;
  })();

  return enCurso;
}
