export type Coord = { lat: number; lng: number };

export const CDMX: Coord = { lat: 19.4326, lng: -99.1332 };
/** Barranca del Muerto 261 — el barrio del seed de demo. */
export const BARRANCA: Coord = { lat: 19.3605, lng: -99.187 };

const R = 6_371_000;
const rad = (g: number) => (g * Math.PI) / 180;

/** Distancia en metros entre dos coordenadas. */
export function distancia(a: Coord, b: Coord) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Rumbo en radianes desde `a` hacia `b`, 0 = norte, creciendo al este. */
export function rumbo(a: Coord, b: Coord) {
  const dLng = rad(b.lng - a.lng);
  const y = Math.sin(dLng) * Math.cos(rad(b.lat));
  const x =
    Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) -
    Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(dLng);
  const ang = Math.atan2(y, x);
  return (ang + 2 * Math.PI) % (2 * Math.PI);
}

export function formatearDistancia(m: number) {
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(1)} km`;
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
