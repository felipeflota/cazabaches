import Link from "next/link";

export default function Reportar() {
  return (
    <main className="flex h-dvh flex-col items-center justify-center gap-5 px-6 text-center pt-safe pb-safe">
      <div className="hazard h-2 w-32 rounded-full" />
      <h1 className="titulo text-4xl text-texto">Aquí va<br />la cámara</h1>
      <p className="max-w-[20rem] text-sm text-secundario">
        Tomas la foto, se marca tu ubicación y el pin cae en el radar. Esta
        pantalla todavía está en obra.
      </p>
      <Link
        href="/"
        className="boton-maquina flex h-14 items-center rounded-2xl bg-senal px-7 text-lg font-semibold text-asfalto"
      >
        Volver al radar
      </Link>
    </main>
  );
}
