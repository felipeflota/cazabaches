export type PersonajeId = "ingeniera" | "maestro";

export type Personaje = {
  id: PersonajeId;
  nombre: string;
  descripcion: string;
};

export const PERSONAJES: Personaje[] = [
  {
    id: "ingeniera",
    nombre: "La Ingeniera",
    descripcion: "Mide, documenta y no deja pasar un bache.",
  },
  {
    id: "maestro",
    nombre: "El Maestro de Obra",
    descripcion: "Lleva 20 años viendo calles rotas. Ya se cansó.",
  },
];

const CLAVE = "cazabaches:personaje";

export function leerPersonaje(): PersonajeId | null {
  if (typeof window === "undefined") return null;
  const v = window.localStorage.getItem(CLAVE);
  return v === "ingeniera" || v === "maestro" ? v : null;
}

export function guardarPersonaje(id: PersonajeId) {
  window.localStorage.setItem(CLAVE, id);
}

/** Volver al inicio: olvida el personaje y vuelve a salir el onboarding. */
export function olvidarPersonaje() {
  window.localStorage.removeItem(CLAVE);
}
