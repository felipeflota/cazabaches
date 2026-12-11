import type { PersonajeId } from "@/lib/personajes";

/**
 * Ilustraciones originales de los personajes de Cazabaches.
 * Estilo plano, amigable: casco amarillo, chaleco reflejante, herramienta en mano.
 */

const PIEL = "#E3A77A";
const PIEL_SOMBRA = "#C98A5E";
const PANTALON = "#4A515C";
const MANGA = "#2A2D33";
const BOTA = "#23262B";
const REFLEJANTE = "#F2F3EF";

function Cuerpo({ children }: { children?: React.ReactNode }) {
  return (
    <>
      {/* piernas */}
      <rect x="43" y="124" width="15" height="34" rx="6" fill={PANTALON} />
      <rect x="62" y="124" width="15" height="34" rx="6" fill={PANTALON} />
      {/* botas */}
      <rect x="40" y="152" width="20" height="12" rx="5" fill={BOTA} />
      <rect x="60" y="152" width="20" height="12" rx="5" fill={BOTA} />
      <rect x="40" y="160" width="20" height="4" rx="2" fill={PIEL_SOMBRA} />
      <rect x="60" y="160" width="20" height="4" rx="2" fill={PIEL_SOMBRA} />

      {/* brazos (mangas) */}
      <rect x="23" y="76" width="14" height="46" rx="7" fill={MANGA} />
      <rect x="83" y="76" width="14" height="46" rx="7" fill={MANGA} />

      {/* torso con chaleco */}
      <rect x="35" y="72" width="50" height="56" rx="12" fill="#FF6B1A" />
      <rect x="55" y="72" width="10" height="56" fill={MANGA} />
      {/* franjas reflejantes */}
      <rect x="35" y="92" width="50" height="6" fill={REFLEJANTE} opacity="0.9" />
      <rect x="35" y="104" width="50" height="6" fill={REFLEJANTE} opacity="0.9" />
      <rect x="55" y="92" width="10" height="6" fill={MANGA} />
      <rect x="55" y="104" width="10" height="6" fill={MANGA} />

      {/* cuello */}
      <rect x="54" y="60" width="12" height="14" rx="4" fill={PIEL_SOMBRA} />

      {children}
    </>
  );
}

function Casco() {
  return (
    <>
      <path d="M40 48a20 20 0 0 1 40 0z" fill="#FFD60A" />
      <rect x="33" y="44" width="54" height="8" rx="4" fill="#FFD60A" />
      <rect x="56" y="30" width="8" height="18" rx="4" fill="#E9BE00" />
    </>
  );
}

export function IngenieraArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 170" className={className} role="img" aria-label="La Ingeniera">
      {/* coleta detrás de la cabeza */}
      <path d="M80 50c12 4 14 18 9 28-3 6-9 4-8-2 2-10 0-18-5-22z" fill="#3B2A22" />
      <Cuerpo>
        {/* cabeza */}
        <circle cx="60" cy="50" r="19" fill={PIEL} />
        {/* fleco */}
        <path d="M41 48a19 19 0 0 1 38 0c-6-5-13-3-19-3s-13-2-19 3z" fill="#3B2A22" />
        <Casco />
        {/* cara */}
        <circle cx="53" cy="53" r="2.4" fill="#23262B" />
        <circle cx="67" cy="53" r="2.4" fill="#23262B" />
        <path
          d="M54 60c3 3 9 3 12 0"
          stroke="#23262B"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
        {/* manos */}
        <circle cx="30" cy="124" r="7" fill={PIEL} />
        <circle cx="90" cy="124" r="7" fill={PIEL} />
        {/* tablero de obra */}
        <g transform="rotate(-10 92 118)">
          <rect x="80" y="100" width="26" height="32" rx="4" fill={REFLEJANTE} />
          <rect x="88" y="96" width="10" height="7" rx="2" fill="#FFD60A" />
          <rect x="85" y="110" width="16" height="2.5" rx="1.2" fill="#8A8F98" />
          <rect x="85" y="117" width="16" height="2.5" rx="1.2" fill="#8A8F98" />
          <rect x="85" y="124" width="10" height="2.5" rx="1.2" fill="#8A8F98" />
        </g>
      </Cuerpo>
    </svg>
  );
}

export function MaestroArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 170" className={className} role="img" aria-label="El Maestro de Obra">
      <Cuerpo>
        {/* cabeza */}
        <circle cx="60" cy="50" r="19" fill={PIEL} />
        {/* patillas */}
        <path d="M41 50c0-3 1-6 2-8v14c-1-2-2-4-2-6z" fill="#2E2A27" />
        <path d="M79 50c0-3-1-6-2-8v14c1-2 2-4 2-6z" fill="#2E2A27" />
        <Casco />
        {/* cara */}
        <circle cx="53" cy="52" r="2.4" fill="#23262B" />
        <circle cx="67" cy="52" r="2.4" fill="#23262B" />
        {/* bigote */}
        <path
          d="M50 60c4-3 7-1 10-1s6-2 10 1c-3 4-7 4-10 4s-7 0-10-4z"
          fill="#2E2A27"
        />
        {/* manos */}
        <circle cx="30" cy="124" r="7" fill={PIEL} />
        <circle cx="90" cy="124" r="7" fill={PIEL} />
        {/* llave de tuercas */}
        <g transform="rotate(20 90 112)">
          <rect x="86" y="92" width="8" height="34" rx="4" fill="#A8AEB8" />
          <path
            d="M84 92a6 6 0 0 1 12 0v6a6 6 0 0 1-12 0z"
            fill="#C9CFD8"
          />
          <rect x="87.5" y="88" width="5" height="7" fill="#111214" />
        </g>
      </Cuerpo>
    </svg>
  );
}

export function PersonajeArt({
  id,
  className,
}: {
  id: PersonajeId;
  className?: string;
}) {
  return id === "ingeniera" ? (
    <IngenieraArt className={className} />
  ) : (
    <MaestroArt className={className} />
  );
}
