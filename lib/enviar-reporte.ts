"use client";

import { createClient } from "./supabase/client";
import { fotoDesdeDataUrl, type Borrador } from "./borrador";
import { sumarXpPorReporte } from "./perfil";
import type { Perfil } from "./perfil";

export type Enviado = { reporteId: string; perfil: Perfil | null };

/**
 * Sube la foto a report-photos/{user_id}/{uuid}.jpg e inserta el reporte.
 * Exige sesión real: la política RLS rechaza sesiones anónimas.
 */
export async function enviarReporte(
  borrador: Borrador,
  userId: string,
): Promise<Enviado> {
  const supabase = createClient();

  const nombre = `${userId}/${crypto.randomUUID()}.jpg`;
  const foto = await fotoDesdeDataUrl(borrador.fotoDataUrl);

  const { error: errSubida } = await supabase.storage
    .from("report-photos")
    .upload(nombre, foto, { contentType: "image/jpeg", upsert: false });

  if (errSubida) throw new Error(`No se pudo subir la foto: ${errSubida.message}`);

  const { data: publica } = supabase.storage
    .from("report-photos")
    .getPublicUrl(nombre);

  const { data, error } = await supabase
    .from("reports")
    .insert({
      user_id: userId,
      photo_url: publica.publicUrl,
      lat: borrador.lat,
      lng: borrador.lng,
      category: borrador.categoria,
      severity: borrador.gravedad,
      title: borrador.titulo,
      description: borrador.descripcion,
    })
    .select("id")
    .single();

  if (error) throw new Error(`No se pudo guardar el reporte: ${error.message}`);

  const perfil = await sumarXpPorReporte();
  return { reporteId: data.id as string, perfil };
}
