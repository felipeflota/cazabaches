"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "./supabase/client";
import { ensureSession } from "./supabase/ensure-session";
import { asegurarPerfil, leerPerfil, type Perfil } from "./perfil";
import type { PersonajeId } from "./personajes";

export type Sesion = {
  user: User | null;
  /** Explorar el radar no exige cuenta; reportar sí. */
  anonimo: boolean;
  perfil: Perfil | null;
  cargando: boolean;
  refrescar: () => Promise<void>;
  setPerfil: (p: Perfil | null) => void;
};

export function useSesion(personaje: PersonajeId): Sesion {
  const [user, setUser] = useState<User | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    const supabase = createClient();
    await ensureSession();

    const { data } = await supabase.auth.getUser();
    const u = data.user ?? null;
    setUser(u);

    if (u && !u.is_anonymous) {
      setPerfil(await asegurarPerfil(u.id, personaje));
    } else {
      setPerfil(null);
    }
    setCargando(false);
  }, [personaje]);

  useEffect(() => {
    void cargar();

    const supabase = createClient();
    const { data: sub } = supabase.auth.onAuthStateChange(async (_evento, sesion) => {
      const u = sesion?.user ?? null;
      setUser(u);
      setPerfil(u && !u.is_anonymous ? await leerPerfil(u.id) : null);
    });

    return () => sub.subscription.unsubscribe();
  }, [cargar]);

  return {
    user,
    anonimo: !user || user.is_anonymous === true,
    perfil,
    cargando,
    refrescar: cargar,
    setPerfil,
  };
}
