# Cazabaches — Sistema de diseño

> Regla de oro: **todo lo que se construya en este repo sigue este documento.**
> Si algo no está aquí, se decide con el criterio "¿se siente obra en la ciudad + videojuego?".

## 1. Concepto

**Obra en la ciudad.** Señalización vial cruzada con videojuego arcade.
Divertido, enérgico, con recompensa constante. El usuario es una persona de
cuadrilla que sale a *cazar* problemas de su calle.

Nada de plantilla genérica de dashboard. Si parece un admin panel, está mal.

- Lenguaje visual: cinta de precaución, conos, vallas, carriles pintados, placas de obra.
- Sensación: cada toque responde, cada acción da algo de vuelta.
- Tono: la ciudad está rota pero arreglarla se siente como jugar.

## 2. Paleta

| Token | Hex | Uso |
|---|---|---|
| `asfalto` | `#111214` | Fondo de la app. Todo vive sobre esto. |
| `superficie` | `#1C1E22` | Tarjetas, hojas, barras, inputs. |
| `señal` (amarillo) | `#FFD60A` | **Acento principal. Solo para lo importante.** CTA, XP, nivel, marca. |
| `chaleco` (naranja) | `#FF6B1A` | Acento secundario, energía, rachas, estados activos. |
| `urgente` (rojo) | `#FF3B30` | Reportes críticos, días sin resolver altos, destructivo. |
| `resuelto` (verde) | `#2EE59D` | Éxito, reporte arreglado, confirmaciones. |
| `texto` | `#F5F5F0` | Texto principal. |
| `secundario` | `#8A8F98` | Texto de apoyo, metadatos, placeholders. |

**Disciplina del amarillo:** máximo un elemento amarillo sólido por pantalla.
El amarillo es el botón de acción o el dato que importa — nunca decoración de fondo.

## 3. Tipografía

Cargadas con `next/font`:

- **Archivo Black** → títulos. Siempre `UPPERCASE`, `tracking-tight`. Es el letrero de obra.
- **Inter** → texto corrido, botones, etiquetas.
- **JetBrains Mono** → números, contadores, días, XP, coordenadas. Todo dato numérico es mono.

Escala: título de pantalla `text-4xl`, sección `text-2xl`, cuerpo `text-base`,
metadato `text-sm`. Nunca texto bajo 14px.

## 4. Motivos gráficos

- **Franjas de precaución**: diagonales amarillo/negro a 45°, utilidad `.hazard`.
  Se usan como subrayado de la marca, borde superior de hojas y separadores de peso.
- **Línea de carril**: línea punteada blanca/amarilla como separador ligero (`.lane`).
- **Conos y vallas**: ilustraciones SVG propias para estados vacíos.
- **Esquinas**: `20px` (`rounded-[20px]`) en tarjetas y hojas. Botones redondos o `rounded-2xl`.
- **Botones**: altura mínima **56px**, estilo "botón de máquina" — relieve sólido,
  sombra dura abajo (`shadow-[0_4px_0_...]`), que se hunde al presionar.

## 5. Gamificación

- **XP y niveles** con títulos:
  1. Aprendiz de Obra
  2. Cazabaches
  3. Jefa/Jefe de Cuadrilla
  4. Leyenda Urbana
- **Barra de XP siempre visible** en la barra superior de la home.
- **+XP flotante animado** en cada acción que suma (sube y se desvanece).
- **Insignias** por logros; **racha diaria** con el naranja chaleco.
- **Confeti + personaje celebrando** al completar un reporte.

Regla: ninguna acción del usuario termina en silencio. Siempre hay feedback.

## 6. Movimiento

Con `motion` (framer-motion), siempre con springs, nunca easing lineal.

- Botones: `whileTap={{ scale: 0.94 }}` — se aplastan.
- Pines del mapa: caen desde arriba y rebotan al aterrizar.
- Números: cuentan hacia arriba, no aparecen de golpe.
- Pantallas: transiciones deslizando lateralmente.
- CTA principal: halo que pulsa en loop.

**`prefers-reduced-motion`**: se respeta siempre. Con la preferencia activa,
las animaciones se reducen a fades cortos y el halo deja de pulsar.

**Háptica**: `navigator.vibrate(10)` al confirmar una acción (si existe).

## 7. Mobile-first de verdad

- Lienzo de diseño: **390 × 844**.
- Acciones principales **abajo**, en zona del pulgar.
- Áreas táctiles mínimas de **48px**.
- `env(safe-area-inset-*)` respetado arriba y abajo.
- **Nada depende de `hover`.** Todo estado se ve con `:active` / selección.
- En desktop: la app se centra en una columna de ~430px con el asfalto alrededor.
  Se ve como una app, no como un sitio estirado.

## 8. Voz

Corta, imperativa, con humor. Español de México.

- Botón principal: **"¡Repórtalo!"**
- Estado vacío: **"Tu calle está perfecta… por ahora"**
- Contador: **"Lleva 23 días esperando"**
- Nunca "Enviar", "Submit", "Continuar" a secas. Siempre con actitud.

## 9. Marca

- **Wordmark**: `CAZABACHES` en Archivo Black, mayúsculas. `BACHES` lleva debajo una
  franja de precaución amarillo/negro como subrayado.
- **Ícono / favicon**: cuadrado redondeado amarillo señal con un pin negro y un
  `!` dentro del pin. SVG, sin degradados.
- **Metadatos**:
  - title: `Cazabaches — Caza los problemas de tu calle`
  - description: `Toma una foto, márcalo en el mapa y haz que lo arreglen. Sube de nivel cada que tu ciudad mejora.`
  - Open Graph con el mismo look (asfalto + wordmark + franjas).

## 10. Personajes

Dos, ilustrados en SVG propio, estilo plano y amigable. **Originales** — no se
parecen a ningún personaje existente.

- **La Ingeniera** — casco amarillo, chaleco naranja reflejante, tablet/plano en mano.
- **El Maestro de Obra** — casco amarillo, chaleco naranja reflejante, llave en mano.

Se eligen en el onboarding, aparecen como avatar en el mapa, en el perfil y en
las celebraciones. La elección se guarda en `localStorage` (y más adelante en la
tabla de perfil de Supabase).
