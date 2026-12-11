"use client";

import { createClient } from "./supabase/client";

/** Traduce los errores de Supabase a algo que alguien en la calle entienda. */
export function mensajeAmigable(bruto: string): string {
  const m = bruto.toLowerCase();
  if (m.includes("invalid login credentials"))
    return "Correo o contraseña incorrectos. Revísalos.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "Ese correo ya tiene cuenta. Cámbiate a «Ya tengo cuenta».";
  if (m.includes("password should be at least"))
    return "La contraseña necesita al menos 6 caracteres.";
  if (m.includes("invalid format") || m.includes("unable to validate email"))
    return "Ese correo no se ve bien. Revisa que esté completo.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Demasiados intentos seguidos. Espera un minuto.";
  if (m.includes("email not confirmed"))
    return "Falta confirmar tu correo. Busca el mensaje en tu bandeja.";
  if (m.includes("network") || m.includes("fetch"))
    return "Se cayó la conexión. Inténtalo otra vez.";
  return "Algo salió mal. Inténtalo de nuevo.";
}

export type ResultadoAuth = { ok: true; userId: string } | { ok: false; error: string };

async function soltarSesionAnonima() {
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  if (data.user?.is_anonymous) await supabase.auth.signOut();
}

export async function crearCuenta(email: string, password: string): Promise<ResultadoAuth> {
  const supabase = createClient();
  await soltarSesionAnonima();

  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };

  // Sin confirmación de correo, signUp ya deja sesión abierta.
  if (!data.session || !data.user) {
    return {
      ok: false,
      error: "Tu cuenta se creó pero falta confirmar el correo antes de entrar.",
    };
  }
  return { ok: true, userId: data.user.id };
}

export async function entrar(email: string, password: string): Promise<ResultadoAuth> {
  const supabase = createClient();
  await soltarSesionAnonima();

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: mensajeAmigable(error.message) };
  if (!data.user) return { ok: false, error: "No se pudo abrir tu sesión." };
  return { ok: true, userId: data.user.id };
}

export async function salir() {
  const supabase = createClient();
  await supabase.auth.signOut();
}
