"use client";

import { Sparkles, AlertCircle } from "lucide-react";
import type { CustomizationConfig, ConceptId } from "@/lib/types";
import { getConceptById } from "@/data/concepts";
import type { ProjectConfigForm } from "./StepConfig";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface StepGenerateProps {
  config: ProjectConfigForm;
  imageDataUrl: string;
  conceptId: ConceptId;
  customization: CustomizationConfig;
  onGenerate: () => void;
}

export function StepGenerate({
  config,
  imageDataUrl,
  conceptId,
  customization,
  onGenerate,
}: StepGenerateProps) {
  const concept = getConceptById(conceptId);

  return (
    <Card className="p-6 sm:p-8">
      <div className="border-b border-[#D8CBB8]/60 pb-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C5A46D]">
          Etapa 5 de 5
        </p>
        <h2 className="mt-1 font-serif text-2xl font-medium text-[#171717] sm:text-3xl">
          Rever e gerar proposta
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#858585]">
          Confirme os detalhes do projeto antes de iniciar a visualização demonstrativa da proposta de renovação.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="overflow-hidden rounded-sm border border-[#D8CBB8]">
              <img
                src={imageDataUrl}
                alt="Fotografia original"
                className="aspect-[16/10] w-full object-cover"
              />
              <p className="bg-[#F6F3ED] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#858585]">
                Fotografia original
              </p>
            </div>
            <div className="overflow-hidden rounded-sm border border-[#C5A46D]/70">
              <img
                src={concept.image}
                alt={concept.name}
                className="aspect-[16/10] w-full object-cover"
              />
              <p className="bg-[#171717] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#C5A46D]">
                Referência · {concept.name}
              </p>
            </div>
          </div>

          <div className="rounded-sm border border-[#C5A46D]/40 bg-[#C5A46D]/10 p-4">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6D3B]" />
              <p className="text-xs leading-relaxed text-[#5C4E3C]">
                <strong>Modo demonstrativo:</strong> neste protótipo, o processamento simula as 5 etapas de criação e apresenta uma proposta visual demonstrativa do conceito selecionado, sem integração com um serviço real de geração de imagem por IA.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-sm border border-[#D8CBB8]/80 bg-[#F6F3ED]/60 p-5">
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between gap-4 border-b border-[#D8CBB8]/50 pb-2">
              <dt className="text-[#858585]">Projeto</dt>
              <dd className="text-right font-medium text-[#171717]">{config.projectName}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#D8CBB8]/50 pb-2">
              <dt className="text-[#858585]">Hotel</dt>
              <dd className="text-right font-medium text-[#171717]">{config.hotelName}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#D8CBB8]/50 pb-2">
              <dt className="text-[#858585]">Tipologia</dt>
              <dd className="text-right text-[#171717]">
                {config.establishmentType} · {config.category}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#D8CBB8]/50 pb-2">
              <dt className="text-[#858585]">Quarto</dt>
              <dd className="text-right text-[#171717]">{config.roomType}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#D8CBB8]/50 pb-2">
              <dt className="text-[#858585]">Conceito</dt>
              <dd className="text-right font-medium text-[#8A6D3B]">{concept.name}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#D8CBB8]/50 pb-2">
              <dt className="text-[#858585]">Cama</dt>
              <dd className="text-right text-[#171717]">{customization.bedType}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#858585]">Iluminação</dt>
              <dd className="max-w-[200px] text-right text-[#171717]">{customization.lighting}</dd>
            </div>
          </dl>

          <Button
            type="button"
            variant="champagne"
            size="lg"
            onClick={onGenerate}
            className="mt-6 w-full py-4 text-xs font-semibold uppercase tracking-[0.16em]"
          >
            <Sparkles className="h-4 w-4" />
            ✨ GERAR DESIGN COM IA
          </Button>
        </div>
      </div>
    </Card>
  );
}
