"use client";

/**
 * El borrador sobrevive al login. Si alguien tiene que crear cuenta a media
 * calle, no vuelve a tomar la foto.
 */

export type Borrador = {
  categoria: string;
  gravedad: number;
  titulo: string;
  descripcion: string;
  lat: number | null;
  lng: number | null;
  fotoDataUrl: string;
  porIA: boolean;
};

const CLAVE = "cazabaches:borrador";

export function guardarBorrador(b: Borrador) {
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify(b));
  } catch (e) {
    // Una foto grande puede llenar sessionStorage; el borrador vive en memoria igual.
    console.warn("[cazabaches] no se pudo guardar el borrador:", e);
  }
}

export function leerBorrador(): Borrador | null {
  try {
    const raw = sessionStorage.getItem(CLAVE);
    return raw ? (JSON.parse(raw) as Borrador) : null;
  } catch {
    return null;
  }
}

export function limpiarBorrador() {
  try {
    sessionStorage.removeItem(CLAVE);
  } catch {
    /* nada que limpiar */
  }
}

/** Reconstruye el Blob de la foto desde el data URL guardado. */
export async function fotoDesdeDataUrl(dataUrl: string): Promise<Blob> {
  const r = await fetch(dataUrl);
  return r.blob();
}
