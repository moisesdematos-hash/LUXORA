import { NextResponse } from "next/server";
import { enhancePromptWithGroq } from "@/lib/ai-providers";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { prompt?: string };
    const raw = body?.prompt?.trim();
    if (!raw) {
      return NextResponse.json({ error: "Prompt vazio." }, { status: 400 });
    }
    const result = await enhancePromptWithGroq(raw);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Falha ao otimizar instrução com Groq." },
      { status: 500 }
    );
  }
}
