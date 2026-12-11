/** XP, niveles y títulos. Ver DESIGN.md §5. */

export type Nivel = {
  nivel: number;
  titulo: string;
  xpMinimo: number;
};

export const NIVELES: Nivel[] = [
  { nivel: 1, titulo: "Aprendiz de Obra", xpMinimo: 0 },
  { nivel: 2, titulo: "Ojo Vigilante", xpMinimo: 100 },
  { nivel: 3, titulo: "Jefa/Jefe de Cuadrilla", xpMinimo: 350 },
  { nivel: 4, titulo: "Leyenda Urbana", xpMinimo: 800 },
];

export const XP = {
  reportar: 50,
  apoyar: 10,
  confirmarArreglo: 75,
} as const;

export function nivelDesdeXp(xp: number) {
  const actual = [...NIVELES].reverse().find((n) => xp >= n.xpMinimo) ?? NIVELES[0];
  const siguiente = NIVELES.find((n) => n.nivel === actual.nivel + 1) ?? null;

  const base = actual.xpMinimo;
  const techo = siguiente?.xpMinimo ?? actual.xpMinimo + 1;
  const progreso = siguiente ? (xp - base) / (techo - base) : 1;

  return {
    ...actual,
    siguiente,
    xpEnNivel: xp - base,
    xpParaSubir: siguiente ? techo - xp : 0,
    progreso: Math.max(0, Math.min(1, progreso)),
  };
}

/** "Lleva 23 días esperando" */
export function diasEsperando(desde: string | Date) {
  const inicio = typeof desde === "string" ? new Date(desde) : desde;
  const ms = Date.now() - inicio.getTime();
  return Math.max(0, Math.floor(ms / 86_400_000));
}
