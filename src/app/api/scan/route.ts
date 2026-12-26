import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export interface RoomScanResult {
  roomType: string;
  detectedElements: string[];
  lightingAssessment: string;
  summary: string;
  mode: "live" | "demo";
}

async function resolveImage(
  image?: string
): Promise<{ mimeType: string; base64: string } | null> {
  if (!image) return null;
  if (image.startsWith("data:")) {
    const match = image.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) return null;
    return { mimeType: match[1], base64: match[2] };
  }
  if (image.startsWith("/images/")) {
    const root = path.resolve(process.cwd(), "public");
    const target = path.resolve(root, `.${image}`);
    if (!target.startsWith(root)) return null;
    try {
      const buf = await readFile(target);
      const ext = path.extname(target).toLowerCase();
      return {
        mimeType:
          ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg",
        base64: buf.toString("base64"),
      };
    } catch {
      return null;
    }
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { image?: string };
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const img = await resolveImage(body.image);

    if (apiKey && img) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;

      const prompt = [
        "Analisa esta fotografia de um espaço interior ou exterior e responde APENAS em JSON válido (sem markdown).",
        'Usa exatamente estas chaves: {"roomType": string, "detectedElements": string[], "lightingAssessment": string, "summary": string}.',
        "Responde em português europeu. roomType pode ser: Quarto standard, Quarto infantil, Suíte júnior, Sala de estar, Sala de jantar, Cozinha, Casa de banho, Corredor, Varanda, Entrada/Hall, Quintal, Jardim, Piscina ou Zona de sombras.",
        "detectedElements deve listar entre 4 e 8 elementos visíveis (ex.: Cama, Mesa de jantar, Ilha, Sofá, Berço/Cama infantil, Árvores, Piscina, Pérgola, Espreguiçadeiras, Cortinas, Pavimento, Candeeiros).",
        "summary deve ser uma frase curta sobre o potencial de renovação para padrão de luxo.",
      ].join(" ");

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inlineData: { mimeType: img.mimeType, data: img.base64 } },
              ],
            },
          ],
          generationConfig: { responseMimeType: "application/json" },
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(rawText) as Partial<RoomScanResult>;
          return NextResponse.json({
            roomType: parsed.roomType || "Quarto standard",
            detectedElements: Array.isArray(parsed.detectedElements)
              ? parsed.detectedElements.slice(0, 10)
              : ["Cama", "Cabeceira", "Cortinas", "Pavimento"],
            lightingAssessment:
              parsed.lightingAssessment || "Iluminação neutra com margem para luz quente indireta.",
            summary:
              parsed.summary ||
              "Espaço com boa proporção arquitetónica, ideal para requalificação de materiais e iluminação.",
            mode: "live",
          } satisfies RoomScanResult);
        }
      }
    }

    // Safe demonstrative fallback
    return NextResponse.json({
      roomType: "Quarto standard",
      detectedElements: [
        "Cama",
        "Cabeceira",
        "Mesas de cabeceira",
        "Candeeiros",
        "Cortinas",
        "Pavimento",
        "Paredes",
      ],
      lightingAssessment:
        "Iluminação natural moderada — recomendado adicionar sanca LED quente (2700K) e pendentes.",
      summary:
        "Análise demonstrativa concluída: espaço pronto para elevar cabeceira, têxteis, pavimento e iluminação para padrão 5 estrelas.",
      mode: "demo",
    } satisfies RoomScanResult);
  } catch {
    return NextResponse.json(
      { error: "Não foi possível analisar a fotografia." },
      { status: 500 }
    );
  }
}
