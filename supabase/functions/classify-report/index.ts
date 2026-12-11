// classify-report — mira la foto de un reporte y la clasifica con Claude.
// La ANTHROPIC_API_KEY vive como secret de Supabase; nunca en el repo.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MEDIA_OK = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const SISTEMA = `Eres inspector de obra de la ciudad. Te llega la foto de algo que
alguien quiere reportar en la vía pública.

Decide si es un problema real de vía pública (bache, fuga de agua, luminaria
descompuesta, basura acumulada, grafiti, u otro desperfecto urbano). Si la foto
no muestra un problema de vía pública — una selfie, un plato de comida, una
mascota, una pared en buen estado — marca valid=false y explica por qué en
reason_if_invalid.

Escribe todo en español mexicano, directo y con un toque de humor ligero, nunca
burlándote de quien reporta. El título es un titular corto; la descripción da el
detalle útil para la cuadrilla que va a ir a arreglarlo.

Gravedad: 1 es cosmético, 3 es molesto, 5 es peligroso para la gente.

Si la categoría es "bache", el título debe empezar con su nombre según la
gravedad que le pusiste:
- gravedad 1 o 2 → "Bachecín"
- gravedad 3 o 4 → "Pozo"
- gravedad 5 → "Cráter"

Por ejemplo: "Bachecín en la esquina", "Pozo que ya tragó una llanta",
"Cráter abriéndose a media calle".`;

const HERRAMIENTA = {
  name: "registrar_reporte",
  description: "Registra la clasificación de la foto del reporte.",
  input_schema: {
    type: "object",
    properties: {
      valid: {
        type: "boolean",
        description: "true si la foto muestra un problema real de vía pública.",
      },
      category: {
        type: "string",
        enum: ["bache", "fuga", "luminaria", "basura", "grafiti", "otro"],
      },
      severity: {
        type: "integer",
        minimum: 1,
        maximum: 5,
        description: "1 cosmético, 3 molesto, 5 peligroso.",
      },
      title: { type: "string", description: "Titular corto, máximo 50 caracteres." },
      description: {
        type: "string",
        description: "Detalle para la cuadrilla, máximo 160 caracteres.",
      },
      reason_if_invalid: {
        type: "string",
        description: "Si valid=false, qué se ve en la foto y por qué no aplica.",
      },
    },
    required: ["valid", "category", "severity", "title", "description"],
    additionalProperties: false,
  },
} as const;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Usa POST" }, 405);

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) return json({ error: "Falta ANTHROPIC_API_KEY en el servidor" }, 500);

  let cuerpo: { image_base64?: string; media_type?: string };
  try {
    cuerpo = await req.json();
  } catch {
    return json({ error: "El cuerpo debe ser JSON" }, 400);
  }

  const { image_base64, media_type } = cuerpo;
  if (!image_base64 || typeof image_base64 !== "string") {
    return json({ error: "Falta image_base64" }, 400);
  }
  if (!media_type || !MEDIA_OK.includes(media_type)) {
    return json({ error: `media_type debe ser uno de: ${MEDIA_OK.join(", ")}` }, 400);
  }

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5",
      max_tokens: 1024,
      system: SISTEMA,
      tools: [HERRAMIENTA],
      // Forzamos la herramienta: la respuesta siempre llega como JSON validado.
      tool_choice: { type: "tool", name: "registrar_reporte" },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type, data: image_base64 },
            },
            { type: "text", text: "Clasifica este reporte." },
          ],
        },
      ],
    }),
  });

  if (!r.ok) {
    const detalle = await r.text();
    console.error("[classify-report] Anthropic respondió", r.status, detalle);
    return json({ error: "No se pudo analizar la foto" }, 502);
  }

  const data = await r.json();
  const bloque = data.content?.find(
    (b: { type: string; name?: string }) =>
      b.type === "tool_use" && b.name === "registrar_reporte",
  );
  if (!bloque) {
    console.error("[classify-report] sin tool_use:", JSON.stringify(data).slice(0, 500));
    return json({ error: "Respuesta inesperada del modelo" }, 502);
  }

  return json(bloque.input);
});
