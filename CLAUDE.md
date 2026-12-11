# Cazabaches

## Producto

App web **mobile-first** para reportar problemas de calle (baches, fugas,
luminarias, basura). Tomas foto → se guarda con tu ubicación → aparece en un
mapa compartido en tiempo real. Los vecinos apoyan reportes (+1) y cada reporte
muestra **cuántos días lleva sin arreglarse**.

Se juega como un juego de exploración de mapa: eres una persona de cuadrilla de
obra que recorre la ciudad cazando problemas para que se arreglen. Mecánica
**100% original** — no se referencia ni se usa nada de marcas de juegos existentes.

Idioma de toda la UI: **español de México**.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4 (tokens en `app/globals.css` con `@theme`, sin `tailwind.config.js`)
- Componentes propios estilo shadcn/ui en `components/ui/` (cva + `cn()`)
- `motion` (framer-motion) para animación, `canvas-confetti` para celebraciones
- `react-leaflet` + `leaflet`, tiles **CARTO dark** (sin API key)
- Supabase: Postgres, Auth anónima, Storage, Realtime
- Deploy en Vercel

## Supabase

Proyecto: **Radar Civil** (`ohvgvgvghdaipilotlvj`). **No tocar ningún otro proyecto.**

- `lib/supabase/client.ts` — cliente de browser
- `lib/supabase/server.ts` — cliente de server (App Router, cookies)
- `lib/supabase/ensure-session.ts` — inicia sesión **anónima** si no hay sesión

Variables (en `.env.local`, nunca commiteadas):

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
```

La publishable key es pública por diseño; la seguridad real vive en **RLS**.
La `service_role` / `secret` key **jamás** entra al repo ni a código de cliente.

## Reglas

1. **`DESIGN.md` manda.** Cualquier UI nueva sigue la paleta, tipografía,
   motivos, movimiento y voz de ese documento. Si no se parece a "obra en la
   ciudad + videojuego", está mal.
2. **Commit + push por cada cambio.** Se trabaja directo en `main`; cada paso
   terminado se commitea y se empuja. Cada push despliega solo en Vercel.
3. **Mobile-first real**: 390×844, acciones abajo, táctiles de 48px,
   safe-area insets, nada que dependa de `hover`.
4. **Ninguna acción en silencio**: toda acción del usuario da feedback visible
   (+XP, confeti, háptica, animación).
5. **`prefers-reduced-motion` se respeta siempre.**
6. **Nada de secretos en el repo.** `.env*` está en `.gitignore`
   (`.env.example` sí se commitea, vacío).
7. Repo **público** en la cuenta personal `felipeflota` — nunca en una organización.

## Estructura

```
app/            rutas (App Router)
components/     componentes de producto
components/ui/  primitivos estilo shadcn
lib/            supabase, gamificación, utilidades
public/         ícono, OG, estáticos
DESIGN.md       sistema de diseño (de lectura obligatoria)
```

## Comandos

```bash
npm run dev     # local
npm run build   # build de producción
npm run lint
```

## Decisiones de producto

- **Reportar exige cuenta.** Las sesiones anónimas sirven para *ver* el radar,
  no para insertar. La política RLS de `reports` ya lo refleja; falta construir
  el registro y conectarlo al flujo de `/reportar` (tarea posterior).
- **Mapa base: OpenStreetMap sin API key.** El look oscuro sale de un filtro CSS
  sobre `.leaflet-tile-pane` únicamente — nunca sobre el contenedor del mapa, o
  se teñirían los pins, el personaje y el radar.

## Edge Functions

- `classify-report` — recibe `{ image_base64, media_type }`, llama a Claude
  (`claude-haiku-4-5`) con la imagen y **tool use** para forzar el JSON de
  salida. La `ANTHROPIC_API_KEY` vive como secret de Supabase; **nunca** en el
  repo ni en código de cliente. Si tarda más de 8 s, la app sigue con llenado
  manual — nadie espera parado en la calle.

El código de las functions es **Deno**, no del bundle de Next: `supabase/functions`
está excluido de `tsconfig.json` a propósito.

## Storage

Bucket `report-photos`, público para lectura. Subir exige cuenta no anónima y
solo dentro de la carpeta `{auth.uid()}/`. Las fotos se comprimen en el
navegador a máx 1280 px, JPEG 0.8, antes de subirse.

## Sesiones

Explorar el radar **no exige cuenta**: la lectura de `reports` funciona con el
rol `anon` de la publishable key. Reportar **sí** exige cuenta real — la hoja de
login aparece al tocar "¡Enviar reporte!", nunca al entrar.

El borrador (incluida la foto ya comprimida) se guarda en `sessionStorage`
antes de abrir el login, para que nadie tenga que volver a tomar la foto.

> ⚠️ En Radar Civil las **sesiones anónimas están desactivadas**
> (`anonymous_provider_disabled`). La app lo tolera y sigue funcionando. Si se
> activan en el dashboard, `ensureSession()` empieza a abrirlas sin cambiar nada
> más del código.

## XP

El XP lo otorga el servidor, no el cliente: `sumar_xp_por_reporte()` es
`security definer` y suma 50 XP fijos al perfil de quien llama. El nivel se
recalcula con un trigger, así que nunca queda fuera de sync con el XP.
