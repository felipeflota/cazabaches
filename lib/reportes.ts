import type { Coord } from "./geo";

export type Reporte = {
  id: string;
  created_at: string;
  user_id: string;
  photo_url: string | null;
  lat: number;
  lng: number;
  category: string;
  severity: number;
  title: string;
  description: string | null;
  status: "abierto" | "en_proceso" | "resuelto";
  votes_count: number;
};

export const CAMPOS =
  "id,created_at,user_id,photo_url,lat,lng,category,severity,title,description,status,votes_count";

/** Radio del radar. Dentro de esto, un reporte es "tu problema". */
export const RADIO_RADAR = 600;

export const ANILLOS = [100, 300, 600] as const;

/** Color por gravedad; verde si ya se resolvió. Ver DESIGN.md §2. */
export function colorGravedad(r: Pick<Reporte, "severity" | "status">) {
  if (r.status === "resuelto") return "#2EE59D";
  return (
    { 1: "#8A8F98", 2: "#FFD60A", 3: "#FF9F1A", 4: "#FF6B1A", 5: "#FF3B30" }[
      r.severity
    ] ?? "#FF9F1A"
  );
}

export const ETIQUETA_CATEGORIA: Record<string, string> = {
  bache: "Bache",
  fuga: "Fuga de agua",
  luminaria: "Luminaria",
  basura: "Basura",
  banqueta: "Banqueta",
  semaforo: "Semáforo",
};

export const ETIQUETA_ESTADO: Record<Reporte["status"], string> = {
  abierto: "Sin atender",
  en_proceso: "En proceso",
  resuelto: "Resuelto",
};

export const coordDe = (r: Reporte): Coord => ({ lat: r.lat, lng: r.lng });

/** Un bache no es un bache: según su gravedad tiene nombre propio. */
export function nombreBache(severity: number) {
  if (severity >= 5) return "Cráter";
  if (severity >= 3) return "Pozo";
  return "Bachecín";
}

/** Etiqueta que ve el usuario. Los baches usan su nombre por gravedad. */
export function etiquetaCategoria(r: Pick<Reporte, "category" | "severity">) {
  if (r.category === "bache") return nombreBache(r.severity);
  return ETIQUETA_CATEGORIA[r.category] ?? "Otro";
}
