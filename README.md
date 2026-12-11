<h1>CAZABACHES</h1>

**Caza los problemas de tu calle.**

Toma una foto de un bache, una fuga, un foco fundido o un tiradero. Se guarda con
tu ubicación y cae como pin en un mapa compartido en tiempo real. Los vecinos lo
apoyan (+1) y cada reporte lleva la cuenta de **cuántos días lleva sin arreglarse**.

Se juega como un juego de exploración de mapa: eres parte de una cuadrilla de obra
que sale a recorrer la ciudad cazando problemas para que se arreglen.

🔗 **[fixthis-green.vercel.app](https://fixthis-green.vercel.app)**

## Estado

Esqueleto visual completo: onboarding, elección de personaje, mapa y barra de XP.
El flujo de cámara y la persistencia de reportes están en obra.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · motion · canvas-confetti ·
react-leaflet con tiles CARTO dark · Supabase (Postgres, Auth anónima, Storage,
Realtime) · Vercel

## Correr en local

```bash
npm install
cp .env.example .env.local   # pega tu URL y publishable key de Supabase
npm run dev
```

## Documentación del repo

- **[`DESIGN.md`](./DESIGN.md)** — sistema de diseño. Lectura obligatoria antes de tocar UI.
- **[`CLAUDE.md`](./CLAUDE.md)** — producto, stack, convenciones y reglas de trabajo.

## Licencia

MIT
