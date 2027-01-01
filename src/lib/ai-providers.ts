import { readFile } from "node:fs/promises";
import path from "node:path";
import { getConceptById } from "@/data/concepts";
import { getBestSpaceImage } from "@/data/space-images";
import type { ConceptId, CustomizationConfig } from "./types";

export type ProviderName = "gemini" | "openai" | "openrouter" | "demo";

export interface GenerateRequestPayload {
  conceptId: ConceptId;
  roomType: string;
  category: string;
  establishmentType: string;
  desiredStyle: string;
  originalImage?: string; // data URL or relative public path
  customization: CustomizationConfig;
  refinementInstruction?: string;
}

export interface ProviderAttempt {
  provider: ProviderName;
  ok: boolean;
  reason?: string;
}

export interface GenerateResult {
  imageUrl: string;
  providerUsed: ProviderName;
  mode: "live" | "demo";
  notice: string;
  promptUsed: string;
  attempts: ProviderAttempt[];
}

export function getProviderAvailability() {
  const forced = (process.env.AI_PROVIDER ?? "auto").toLowerCase();
  const gemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const openai = Boolean(process.env.OPENAI_API_KEY?.trim());
  const openrouter = Boolean(process.env.OPENROUTER_API_KEY?.trim());
  const groq = Boolean(process.env.GROQ_API_KEY?.trim());
  const hasAnyLive =
    forced !== "demo" && (gemini || openai || openrouter);

  return {
    forcedProvider: forced,
    gemini,
    openai,
    openrouter,
    groq,
    supabase: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
    ),
    activeMode: hasAnyLive ? ("live" as const) : ("demo" as const),
  };
}

export function buildArchitecturalPrompt(input: GenerateRequestPayload): string {
  const concept = getConceptById(input.conceptId);
  const parts = [
    `Redesign this ${input.roomType} for a ${input.category} ${input.establishmentType} in the "${concept.name}" luxury hospitality style (${input.desiredStyle}).`,
    `CRITICAL ARCHITECTURAL RULE: Strictly preserve the exact room geometry, walls, windows, doors, ceiling height, camera angle, perspective, and proportions of the original photograph. Only upgrade interior decor, finishes, furniture, lighting, and textiles.`,
    `Concept aesthetic: ${concept.description}`,
    `Bed: ${input.customization.bedType}.`,
    `Headboard: ${input.customization.headboard}.`,
    `Color palette: ${input.customization.colorPalette}.`,
    `Flooring: ${input.customization.flooring}.`,
    `Walls: ${input.customization.walls}.`,
    `Curtains: ${input.customization.curtains}.`,
    `Lighting: ${input.customization.lighting}.`,
    `Furniture: ${input.customization.furniture}.`,
    `Decor: ${input.customization.decor}.`,
  ];

  if (input.customization.additionalNotes?.trim()) {
    parts.push(`Client briefing: ${input.customization.additionalNotes.trim()}.`);
  }

  if (input.refinementInstruction?.trim()) {
    parts.push(
      `SPECIFIC REFINEMENT INSTRUCTION (apply carefully): ${input.refinementInstruction.trim()}.`
    );
  }

  parts.push(
    `Output style: Photorealistic Architectural Digest magazine photography, natural balanced lighting, crisp high-end hospitality materials, no text, no watermarks, no people.`
  );

  return parts.join(" ");
}

async function resolveImagePayload(
  originalImage?: string
): Promise<{ mimeType: string; base64: string } | null> {
  if (!originalImage) return null;

  if (originalImage.startsWith("data:")) {
    const match = originalImage.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) return null;
    return { mimeType: match[1], base64: match[2] };
  }

  // Safely resolve local public assets such as /images/room-before.jpg
  if (originalImage.startsWith("/images/")) {
    const publicRoot = path.resolve(process.cwd(), "public");
    const target = path.resolve(publicRoot, `.${originalImage}`);
    if (!target.startsWith(publicRoot)) return null;
    try {
      const buf = await readFile(target);
      const ext = path.extname(target).toLowerCase();
      const mimeType =
        ext === ".png"
          ? "image/png"
          : ext === ".webp"
            ? "image/webp"
            : "image/jpeg";
      return { mimeType, base64: buf.toString("base64") };
    } catch {
      return null;
    }
  }

  return null;
}

async function callGemini(prompt: string, originalImage?: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY não configurada");

  const primaryModel =
    process.env.GEMINI_IMAGE_MODEL?.trim() || "gemini-3.1-flash-image";
  const candidateModels = Array.from(
    new Set([
      primaryModel,
      "gemini-3.1-flash-image",
      "gemini-2.5-flash-image",
    ])
  );

  const parts: Array<Record<string, unknown>> = [{ text: prompt }];
  const parsed = await resolveImagePayload(originalImage);
  if (parsed) {
    parts.push({
      inlineData: {
        mimeType: parsed.mimeType,
        data: parsed.base64,
      },
    });
  }

  let lastError = "Erro desconhecido";
  for (const model of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { responseModalities: ["IMAGE", "TEXT"] },
      }),
    });

    if (!res.ok) {
      let detail = "";
      try {
        const errJson = (await res.json()) as { error?: { message?: string } };
        detail = errJson.error?.message ? ` — ${errJson.error.message.slice(0, 140)}` : "";
      } catch {
        // ignore parse error
      }
      lastError = `Gemini (${model}) HTTP ${res.status}${detail}`;
      if (res.status === 404 && candidateModels.length > 1) {
        continue;
      }
      throw new Error(lastError);
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }>;
        };
      }>;
    };

    const imagePart = data.candidates?.[0]?.content?.parts?.find(
      (p) => p.inlineData?.data
    );

    if (!imagePart?.inlineData?.data) {
      throw new Error(`Resposta Gemini (${model}) sem dados de imagem`);
    }

    const mime = imagePart.inlineData.mimeType || "image/png";
    return `data:${mime};base64,${imagePart.inlineData.data}`;
  }

  throw new Error(lastError);
}

async function callOpenAI(prompt: string, originalImage?: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) throw new Error("OPENAI_API_KEY não configurada");

  const model = process.env.OPENAI_IMAGE_MODEL?.trim() || "gpt-image-1";
  const parsed = await resolveImagePayload(originalImage);

  let res: Response;
  if (parsed) {
    const form = new FormData();
    const bytes = Buffer.from(parsed.base64, "base64");
    const ext = parsed.mimeType.includes("png") ? "png" : "jpg";
    form.append("model", model);
    form.append("prompt", prompt);
    form.append("size", "1536x1024");
    form.append(
      "image",
      new Blob([bytes], { type: parsed.mimeType }),
      `room.${ext}`
    );

    res = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    });
  } else {
    res = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        prompt,
        size: "1536x1024",
      }),
    });
  }

  if (!res.ok) {
    throw new Error(`OpenAI HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    data?: Array<{ b64_json?: string; url?: string }>;
  };

  const first = data.data?.[0];
  if (first?.b64_json) {
    return `data:image/png;base64,${first.b64_json}`;
  }
  if (first?.url) {
    return first.url;
  }

  throw new Error("Resposta OpenAI sem dados de imagem");
}

async function callOpenRouter(prompt: string, originalImage?: string): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) throw new Error("OPENROUTER_API_KEY não configurada");

  const model =
    process.env.OPENROUTER_IMAGE_MODEL?.trim() ||
    "google/gemini-2.5-flash-image-preview";

  const content: Array<Record<string, unknown>> = [{ type: "text", text: prompt }];
  const parsed = await resolveImagePayload(originalImage);
  if (parsed) {
    content.push({
      type: "image_url",
      image_url: { url: `data:${parsed.mimeType};base64,${parsed.base64}` },
    });
  }

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "X-Title": "LUXORA HOSPITALITY AI",
    },
    body: JSON.stringify({
      model,
      modalities: ["image", "text"],
      messages: [{ role: "user", content }],
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenRouter HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{
      message?: {
        images?: Array<{ image_url?: { url?: string } }>;
      };
    }>;
  };

  const url = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  if (!url) {
    throw new Error("Resposta OpenRouter sem imagem retornada");
  }
  return url;
}

export async function enhancePromptWithGroq(rawPrompt: string): Promise<{
  prompt: string;
  usedGroq: boolean;
}> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return { prompt: rawPrompt, usedGroq: false };

  const preferred = process.env.GROQ_MODEL?.trim();
  const candidates = [
    ...(preferred && preferred !== "llama-3.3-70b-versatile" ? [preferred] : []),
    "openai/gpt-oss-120b",
    "qwen/qwen3.8-27b",
  ];
  for (const model of candidates) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          temperature: 0.35,
          max_tokens: 450,
          messages: [
            {
              role: "system",
              content:
                "You are a senior luxury interior architect and prompt engineer. Refine the user's interior/exterior redesign prompt into one concise, vivid English prompt for image-to-image editing. CRITICAL: Preserve the exact room geometry, walls, windows, doors, camera angle, and proportions. Output ONLY the refined prompt, no quotes or commentary.",
            },
            { role: "user", content: rawPrompt },
          ],
        }),
      });

      if (!res.ok) continue;
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const refined = data.choices?.[0]?.message?.content?.trim();
      if (refined) return { prompt: refined, usedGroq: true };
    } catch {
      continue;
    }
  }
  return { prompt: rawPrompt, usedGroq: false };
}

export async function generateDesignProposal(
  input: GenerateRequestPayload
): Promise<GenerateResult> {
  const basePrompt = buildArchitecturalPrompt(input);
  const { prompt: promptUsed } = await enhancePromptWithGroq(basePrompt);
  const concept = getConceptById(input.conceptId);
  const availability = getProviderAvailability();
  const attempts: ProviderAttempt[] = [];

  const order: Array<"gemini" | "openai" | "openrouter"> =
    availability.forcedProvider === "demo"
      ? []
      : availability.forcedProvider === "gemini"
        ? ["gemini"]
        : availability.forcedProvider === "openai"
          ? ["openai"]
          : availability.forcedProvider === "openrouter"
            ? ["openrouter"]
            : ["gemini", "openai", "openrouter"];

  for (const provider of order) {
    if (!availability[provider]) {
      attempts.push({ provider, ok: false, reason: "Chave não configurada" });
      continue;
    }

    try {
      const imageUrl =
        provider === "gemini"
          ? await callGemini(promptUsed, input.originalImage)
          : provider === "openai"
            ? await callOpenAI(promptUsed, input.originalImage)
            : await callOpenRouter(promptUsed, input.originalImage);

      attempts.push({ provider, ok: true });
      return {
        imageUrl,
        providerUsed: provider,
        mode: "live",
        notice: `Imagem gerada em tempo real via ${provider.toUpperCase()}.`,
        promptUsed,
        attempts,
      };
    } catch (err) {
      const reason =
        err instanceof Error ? err.message : "Erro desconhecido do fornecedor";
      attempts.push({ provider, ok: false, reason });
    }
  }

  // Safe local demo fallback — matches the exact space type (kitchen, dining, pool, garden, kids, bath, bedroom)
  return {
    imageUrl: getBestSpaceImage(input.roomType, input.conceptId),
    providerUsed: "demo",
    mode: "demo",
    notice:
      "Modo demonstrativo ativo (sem IA). Foi aplicada uma fotografia de estúdio correspondente ao tipo de espaço selecionado.",
    promptUsed,
    attempts,
  };
}
