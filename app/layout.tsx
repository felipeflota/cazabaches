import type { Metadata, Viewport } from "next";
import { Archivo_Black, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const archivoBlack = Archivo_Black({
  variable: "--font-archivo-black",
  weight: "400",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cazabaches — Caza los problemas de tu calle",
  description:
    "Toma una foto, márcalo en el mapa y haz que lo arreglen. Sube de nivel cada que tu ciudad mejora.",
  applicationName: "Cazabaches",
  openGraph: {
    title: "Cazabaches — Caza los problemas de tu calle",
    description:
      "Toma una foto, márcalo en el mapa y haz que lo arreglen. Sube de nivel cada que tu ciudad mejora.",
    type: "website",
    locale: "es_MX",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cazabaches — Caza los problemas de tu calle",
    description:
      "Toma una foto, márcalo en el mapa y haz que lo arreglen. Sube de nivel cada que tu ciudad mejora.",
  },
};

export const viewport: Viewport = {
  themeColor: "#111214",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-MX"
      className={`${archivoBlack.variable} ${inter.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="min-h-full bg-asfalto text-texto antialiased">
        {/* En desktop la app vive centrada, como app. Ver DESIGN.md §7. */}
        <div className="mx-auto h-dvh w-full max-w-[430px] overflow-hidden bg-asfalto sm:border-x sm:border-white/10">
          {children}
        </div>
      </body>
    </html>
  );
}
