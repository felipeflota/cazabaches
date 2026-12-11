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
type Fuente = { dibujable: CanvasImageSource; ancho: number; alto: number; soltar: () => void };

/**
 * Safari no decodifica HEIC con createImageBitmap, pero sí con <img>.
 * Sin este respaldo, una foto de iPhone tomada desde la galería truena.
 */
async function decodificar(archivo: File): Promise<Fuente> {
  try {
    const bitmap = await createImageBitmap(archivo);
    return {
      dibujable: bitmap,
      ancho: bitmap.width,
      alto: bitmap.height,
      soltar: () => bitmap.close?.(),
    };
  } catch {
    const url = URL.createObjectURL(archivo);
    try {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      await img.decode();
      return {
        dibujable: img,
        ancho: img.naturalWidth,
        alto: img.naturalHeight,
        soltar: () => URL.revokeObjectURL(url),
      };
    } catch {
      URL.revokeObjectURL(url);
      throw new Error("No pude leer esa foto. Intenta con otra.");
    }
  }
}

export async function comprimirFoto(archivo: File): Promise<FotoLista> {
  const fuente = await decodificar(archivo);
  const escala = Math.min(1, MAX_LADO / Math.max(fuente.ancho, fuente.alto));
  const ancho = Math.round(fuente.ancho * escala);
  const alto = Math.round(fuente.alto * escala);

  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext("2d");
  if (!ctx) {
    fuente.soltar();
    throw new Error("No se pudo preparar la foto");
  }
  ctx.drawImage(fuente.dibujable, 0, 0, ancho, alto);
  fuente.soltar();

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
