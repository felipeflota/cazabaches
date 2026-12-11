"use client";

export type FotoLista = {
  blob: Blob;
  base64: string;
  mediaType: "image/jpeg";
  dataUrl: string;
  ancho: number;
  alto: number;
};

const MAX_LADO = 1280;
const CALIDAD = 0.8;

/**
 * Comprime la foto en el navegador a máx 1280px de lado mayor, JPEG 0.8.
 * Subir 12 MB desde un celular en la calle no es opción.
 */
export async function comprimirFoto(archivo: File): Promise<FotoLista> {
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, MAX_LADO / Math.max(bitmap.width, bitmap.height));
  const ancho = Math.round(bitmap.width * escala);
  const alto = Math.round(bitmap.height * escala);

  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext("2d");
  if (!ctx) throw new Error("No se pudo preparar la foto");
  ctx.drawImage(bitmap, 0, 0, ancho, alto);
  bitmap.close?.();

  const blob = await new Promise<Blob>((resolve, reject) => {
    lienzo.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("No se pudo comprimir la foto"))),
      "image/jpeg",
      CALIDAD,
    );
  });

  const dataUrl = lienzo.toDataURL("image/jpeg", CALIDAD);
  return {
    blob,
    base64: dataUrl.split(",")[1],
    mediaType: "image/jpeg",
    dataUrl,
    ancho,
    alto,
  };
}
