import { NextResponse } from "next/server";
import { FLOORPLAN_PRESETS, type FloorplanModel, type FloorplanRoom } from "@/data/floorplans";

export const runtime = "nodejs";

function parseDataUrl(dataUrl?: string): { mimeType: string; base64: string } | null {
  if (!dataUrl || !dataUrl.startsWith("data:")) return null;
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], base64: match[2] };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      image?: string;
      name?: string;
    };

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const parsedImg = parseDataUrl(body.image);

    if (apiKey && parsedImg) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;

      const prompt = [
        "Analisa esta planta baixa de uma casa ou suíte de hotel e devolve APENAS JSON válido.",
        'Formato exato: {"name": string, "description": string, "areaSqm": number, "rooms": [{"id": string, "name": string, "type": "bedroom"|"kids"|"living"|"dining"|"kitchen"|"bathroom"|"office"|"hall"|"corridor"|"balcony"|"garden"|"pool", "x": number, "z": number, "width": number, "depth": number}]}.',
        "Regras geométricas: usa metros aproximados, centra o layout perto de x=0, z=0, mantém as divisões sem sobreposição grave (width entre 2 e 8, depth entre 2 e 8). Máximo 12 divisões (incluindo jardim, varanda, quintal, corredor e piscina se visíveis).",
        "Nomes das divisões em português europeu.",
      ].join(" ");

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inlineData: { mimeType: parsedImg.mimeType, data: parsedImg.base64 } },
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
        const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const json = JSON.parse(raw) as Partial<FloorplanModel>;
          if (Array.isArray(json.rooms) && json.rooms.length > 0) {
            const sanitizedRooms: FloorplanRoom[] = json.rooms.slice(0, 8).map((r, idx) => ({
              id: r.id || `room-${idx + 1}`,
              name: r.name || `Divisão ${idx + 1}`,
              type: r.type || "living",
              x: Number.isFinite(r.x) ? Number(r.x) : idx * 3 - 3,
              z: Number.isFinite(r.z) ? Number(r.z) : 0,
              width: Math.max(2, Math.min(8, Number(r.width) || 4)),
              depth: Math.max(2, Math.min(8, Number(r.depth) || 4)),
            }));

            return NextResponse.json({
              model: {
                id: `custom-${Date.now()}`,
                name: json.name || body.name || "Planta Importada",
                description:
                  json.description ||
                  "Modelo 3D gerado automaticamente a partir da planta enviada.",
                areaSqm: Number(json.areaSqm) || 95,
                rooms: sanitizedRooms,
              } satisfies FloorplanModel,
              mode: "live" as const,
            });
          }
        }
      }
    }

    // Clean fallback to realistic T2 layout
    const fallback = FLOORPLAN_PRESETS[1];
    return NextResponse.json({
      model: {
        ...fallback,
        id: `demo-${Date.now()}`,
        name: body.name ? `${body.name} (Base Demo)` : fallback.name,
      },
      mode: "demo" as const,
    });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível interpretar a planta." },
      { status: 500 }
    );
  }
}
