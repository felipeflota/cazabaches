"use client";

import { createClient } from "./supabase/client";
import type { PersonajeId } from "./personajes";

export type Perfil = {
  id: string;
  character: PersonajeId;
  xp: number;
  level: number;
};

const CAMPOS = "id,character,xp,level";

/** Lee el perfil del usuario; si no existe todavía, lo crea con su personaje. */
export async function asegurarPerfil(
  userId: string,
  personaje: PersonajeId,
): Promise<Perfil | null> {
  const supabase = createClient();

  const { data } = await supabase
    .from("profiles")
    .select(CAMPOS)
    .eq("id", userId)
    .maybeSingle();

  if (data) return data as Perfil;

  const { data: nuevo, error } = await supabase
    .from("profiles")
    .insert({ id: userId, character: personaje })
    .select(CAMPOS)
    .single();

  if (error) {
    console.error("[cazabaches] no se pudo crear el perfil:", error.message);
    return null;
  }
  return nuevo as Perfil;
}

export async function leerPerfil(userId: string): Promise<Perfil | null> {
  const supabase = createClient();
  const { data } = await supabase
    .from("profiles")
    .select(CAMPOS)
    .eq("id", userId)
    .maybeSingle();
  return (data as Perfil) ?? null;
}

/** El servidor decide cuánto XP vale un reporte. */
export async function sumarXpPorReporte(): Promise<Perfil | null> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("sumar_xp_por_reporte");
  if (error) {
    console.error("[cazabaches] no se pudo sumar XP:", error.message);
    return null;
  }
  return (data as Perfil) ?? null;
}
