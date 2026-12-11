"use client";

import { createClient } from "./supabase/client";

export type Clasificacion = {
  valid: boolean;
  category: "bache" | "fuga" | "luminaria" | "basura" | "grafiti" | "otro";
  severity: number;
  title: string;
  description: string;
  reason_if_invalid?: string;
};

/** Si la IA tarda más que esto, el usuario llena a mano. Nadie espera parado en la calle. */
const LIMITE_MS = 8000;

export type ResultadoIA =
  | { estado: "ok"; datos: Clasificacion }
  | { estado: "invalida"; razon: string }
  | { estado: "manual" };

export async function clasificarFoto(
  base64: string,
  mediaType: string,
): Promise<ResultadoIA> {
  const llamada = (async (): Promise<ResultadoIA> => {
    const supabase = createClient();
    const { data, error } = await supabase.functions.invoke<Clasificacion>(
      "classify-report",
      { body: { image_base64: base64, media_type: mediaType } },
    );

    if (error || !data) {
      console.error("[cazabaches] classify-report falló:", error?.message);
      return { estado: "manual" };
    }
    if (!data.valid) {
      return {
        estado: "invalida",
        razon:
          data.reason_if_invalid?.trim() || "Eso no parece un problema de la calle.",
      };
    }
    return { estado: "ok", datos: data };
  })();

  // Carrera real: pase lo que pase, a los 8 s seguimos a llenado manual.
  const limite = new Promise<ResultadoIA>((resolve) =>
    setTimeout(() => resolve({ estado: "manual" }), LIMITE_MS),
  );

  try {
    return await Promise.race([llamada, limite]);
  } catch (e) {
    console.error("[cazabaches] classify-report no respondió:", e);
    return { estado: "manual" };
  }
}
