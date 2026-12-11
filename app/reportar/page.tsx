"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import confetti from "canvas-confetti";
import { Boton } from "@/components/ui/boton";
import { VisorObra } from "@/components/visor-obra";
import { Escaneo } from "@/components/escaneo";
import { MiniMapaCliente } from "@/components/mini-mapa-cliente";
import { PersonajeArt } from "@/components/personaje-art";
import { comprimirFoto, type FotoLista } from "@/lib/comprimir";
import { clasificarFoto } from "@/lib/clasificar";
import { useUbicacion } from "@/lib/use-ubicacion";
import { BARRANCA, type Coord } from "@/lib/geo";
import { ETIQUETA_CATEGORIA } from "@/lib/reportes";
import { leerPersonaje, type PersonajeId } from "@/lib/personajes";
import { haptic } from "@/lib/utils";

type Paso = "foto" | "analizando" | "invalida" | "editando" | "listo";

const CATEGORIAS = ["bache", "fuga", "luminaria", "basura", "grafiti", "otro"] as const;

const campo =
  "w-full rounded-2xl border border-white/10 bg-superficie px-4 py-3 text-base text-texto outline-none placeholder:text-secundario focus:border-senal";

/** Cada dato se revela por separado, no todos de golpe. Ver DESIGN.md §6. */
function Revela({ i, children }: { i: number; children: React.ReactNode }) {
  const reducido = useReducedMotion();
  return (
    <motion.div
      initial={reducido ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: reducido ? 0 : i * 0.18, type: "spring", stiffness: 280, damping: 26 }}
      className="space-y-1.5"
    >
      {children}
    </motion.div>
  );
}

export default function Reportar() {
  const router = useRouter();
  const [paso, setPaso] = useState<Paso>("foto");
  const [foto, setFoto] = useState<FotoLista | null>(null);
  const [personaje, setPersonaje] = useState<PersonajeId>("ingeniera");
  const [razonInvalida, setRazonInvalida] = useState("");
  const [porIA, setPorIA] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const [categoria, setCategoria] = useState<string>("bache");
  const [gravedad, setGravedad] = useState(3);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");

  const { estado, coord, pedir } = useUbicacion();
  const [pin, setPin] = useState<Coord | null>(null);

  useEffect(() => setPersonaje(leerPersonaje() ?? "ingeniera"), []);
  useEffect(() => { if (estado === "inicial") pedir(); }, [estado, pedir]);
  useEffect(() => { if (coord && !pin) setPin(coord); }, [coord, pin]);

  async function alElegirFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    haptic();

    const lista = await comprimirFoto(archivo);
    setFoto(lista);
    setPaso("analizando");

    const r = await clasificarFoto(lista.base64, lista.mediaType);
    if (r.estado === "invalida") {
      setRazonInvalida(r.razon);
      setPaso("invalida");
      return;
    }
    if (r.estado === "ok") {
      setCategoria(r.datos.category);
      setGravedad(r.datos.severity);
      setTitulo(r.datos.title);
      setDescripcion(r.datos.description);
      setPorIA(true);
    } else {
      setPorIA(false);
    }
    setPaso("editando");
  }

  function otraFoto() {
    setFoto(null);
    setTitulo("");
    setDescripcion("");
    setPorIA(false);
    setPaso("foto");
    if (inputRef.current) inputRef.current.value = "";
  }

  function enviar() {
    haptic(14);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      confetti({
        particleCount: 110,
        spread: 75,
        origin: { y: 0.65 },
        colors: ["#FFD60A", "#FF6B1A", "#2EE59D", "#F5F5F0"],
        disableForReducedMotion: true,
      });
    }
    // Borrador listo en memoria; el insert real llega en la siguiente tarea.
    console.info("[fixthis] borrador de reporte:", {
      categoria, gravedad, titulo, descripcion,
      lat: pin?.lat ?? null, lng: pin?.lng ?? null,
      foto_bytes: foto?.blob.size ?? 0,
    });
    setPaso("listo");
  }

  return (
    <main className="flex h-dvh w-full flex-col pt-safe pb-safe">
      <header className="flex items-center justify-between px-5 pt-3 pb-2">
        <Link href="/" className="font-mono text-sm text-secundario" aria-label="Volver al radar">
          ← Radar
        </Link>
        <h1 className="titulo text-lg text-texto">Nuevo reporte</h1>
        <span className="w-14" />
      </header>
      <div className="hazard mx-5 h-1.5 rounded-full" />

      <div className="flex-1 overflow-y-auto px-5 py-5">
        <AnimatePresence mode="wait">
          {paso === "foto" && (
            <motion.div key="foto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex h-full flex-col items-center justify-center gap-6 text-center">
              <VisorObra className="flex h-60 w-full items-center justify-center">
                <div className="space-y-2">
                  <p className="titulo text-2xl text-texto">Apúntale<br />al problema</p>
                  <p className="font-mono text-xs text-secundario">cámara trasera</p>
                </div>
              </VisorObra>
              <p className="max-w-[20rem] text-sm text-secundario">
                Toma la foto y yo la analizo: categoría, gravedad y descripción salen solas.
              </p>
            </motion.div>
          )}

          {paso === "analizando" && foto && (
            <motion.div key="analizando" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Escaneo foto={foto.dataUrl} personaje={personaje} />
            </motion.div>
          )}

          {paso === "invalida" && (
            <motion.div key="invalida" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex h-full flex-col items-center justify-center gap-5 text-center">
              <div className="h-40 w-28"><PersonajeArt id={personaje} className="h-full w-full" /></div>
              <h2 className="titulo text-3xl text-texto">Ahí no hay<br />nada roto</h2>
              <p className="max-w-[20rem] text-sm text-secundario">{razonInvalida}</p>
              <Boton className="w-full" onClick={otraFoto}>Otra foto</Boton>
            </motion.div>
          )}

          {paso === "editando" && foto && (
            <motion.div key="editando" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="space-y-5 pb-4">
              <VisorObra>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={foto.dataUrl} alt="Foto del reporte" className="h-44 w-full object-cover" />
              </VisorObra>

              <p className="font-mono text-[11px] text-secundario">
                {porIA ? "Lo llené por ti. Corrige lo que quieras." : "No pude analizarla. Llénalo tú."}
              </p>

              <Revela i={0}>
                <label htmlFor="cat" className="text-[11px] text-secundario">Categoría</label>
                <select id="cat" value={categoria} onChange={(e) => setCategoria(e.target.value)} className={campo}>
                  {CATEGORIAS.map((c) => (
                    <option key={c} value={c}>{ETIQUETA_CATEGORIA[c] ?? "Otro"}</option>
                  ))}
                </select>
              </Revela>

              <Revela i={1}>
                <label className="text-[11px] text-secundario">Gravedad</label>
                <div className="flex gap-2" role="group" aria-label="Gravedad">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" aria-pressed={gravedad === n}
                      onClick={() => { haptic(); setGravedad(n); }}
                      className={`h-12 flex-1 rounded-2xl font-mono text-base ${
                        gravedad >= n ? "bg-senal text-asfalto" : "bg-superficie text-secundario"
                      }`}>
                      {n}
                    </button>
                  ))}
                </div>
              </Revela>

              <Revela i={2}>
                <label htmlFor="tit" className="text-[11px] text-secundario">Título</label>
                <input id="tit" value={titulo} maxLength={50} onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Bache que ya se tragó una llanta" className={campo} />
              </Revela>

              <Revela i={3}>
                <label htmlFor="desc" className="text-[11px] text-secundario">Descripción</label>
                <textarea id="desc" value={descripcion} maxLength={160} rows={3}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="A media calle, sin señalizar." className={`${campo} resize-none`} />
              </Revela>

              <Revela i={4}>
                <label className="text-[11px] text-secundario">
                  Ubicación — arrastra el pin para afinarla
                </label>
                <div className="h-44 overflow-hidden rounded-[20px] border border-white/10">
                  <MiniMapaCliente centro={pin ?? coord ?? BARRANCA} onMover={setPin} />
                </div>
                <p className="font-mono text-[11px] text-secundario">
                  {pin ? `${pin.lat.toFixed(5)}, ${pin.lng.toFixed(5)}` : "Buscando tu ubicación…"}
                  {estado === "negada" && " · sin permiso, ajústalo a mano"}
                </p>
              </Revela>

              <div className="flex gap-2 pt-1">
                <Boton variante="superficie" tamano="medio" onClick={otraFoto}>Otra foto</Boton>
                <Boton className="flex-1" disabled={!titulo.trim()} onClick={enviar}>
                  ¡Enviar reporte!
                </Boton>
              </div>
            </motion.div>
          )}

          {paso === "listo" && (
            <motion.div key="listo" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="flex h-full flex-col items-center justify-center gap-5 text-center">
              <div className="h-40 w-28"><PersonajeArt id={personaje} className="h-full w-full" /></div>
              <h2 className="titulo text-3xl text-resuelto">¡Borrador<br />listo!</h2>
              <p className="max-w-[20rem] text-sm text-secundario">
                <span className="text-texto">{titulo}</span><br />
                Todavía no se sube al radar — eso lo conectamos en la siguiente tarea.
              </p>
              <Boton className="w-full" onClick={() => router.push("/")}>Volver al radar</Boton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {paso === "foto" && (
        <div className="px-5 pb-2">
          <Boton className="w-full" onClick={() => inputRef.current?.click()}>
            Tomar foto
          </Boton>
        </div>
      )}

      <input ref={inputRef} type="file" accept="image/*" capture="environment"
        onChange={alElegirFoto} className="hidden" />
    </main>
  );
}
