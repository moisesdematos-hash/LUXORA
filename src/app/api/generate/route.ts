import { NextResponse } from "next/server";
import {
  generateDesignProposal,
  type GenerateRequestPayload,
} from "@/lib/ai-providers";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<GenerateRequestPayload>;

    if (!body?.conceptId || !body?.customization) {
      return NextResponse.json(
        { error: "Dados insuficientes para gerar a proposta." },
        { status: 400 }
      );
    }

    const result = await generateDesignProposal({
      conceptId: body.conceptId,
      roomType: body.roomType || "Quarto standard",
      category: body.category || "5 estrelas",
      establishmentType: body.establishmentType || "Hotel",
      desiredStyle: body.desiredStyle || "Luxo contemporâneo",
      originalImage: body.originalImage,
      customization: body.customization,
      refinementInstruction: body.refinementInstruction,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Falha inesperada ao processar o pedido de geração." },
      { status: 500 }
    );
  }
}
