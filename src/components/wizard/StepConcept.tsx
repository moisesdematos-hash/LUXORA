"use client";

import { Check } from "lucide-react";
import { DESIGN_CONCEPTS } from "@/data/concepts";
import type { ConceptId } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface StepConceptProps {
  selectedConceptId: ConceptId;
  onSelect: (id: ConceptId) => void;
}

export function StepConcept({ selectedConceptId, onSelect }: StepConceptProps) {
  return (
    <Card className="p-6 sm:p-8">
      <div className="border-b border-[#D8CBB8]/60 pb-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C5A46D]">
          Etapa 3 de 5
        </p>
        <h2 className="mt-1 font-serif text-2xl font-medium text-[#171717] sm:text-3xl">
          Escolha do conceito visual
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#858585]">
          Selecione a direção estética que definirá materiais, paleta cromática, iluminação e atmosfera do quarto.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        {DESIGN_CONCEPTS.map((concept) => {
          const selected = concept.id === selectedConceptId;

          return (
            <button
              key={concept.id}
              type="button"
              onClick={() => onSelect(concept.id)}
              className={cn(
                "group relative flex flex-col overflow-hidden rounded-sm border text-left transition-all duration-200 cursor-pointer",
                selected
                  ? "border-[#C5A46D] bg-[#F6F3ED]/60 ring-1 ring-[#C5A46D]"
                  : "border-[#D8CBB8]/80 bg-white hover:border-[#C5A46D]/60"
              )}
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#D8CBB8]/30">
                <img
                  src={concept.image}
                  alt={concept.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                {selected && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-sm bg-[#171717] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#C5A46D]">
                    <Check className="h-3 w-3" />
                    Selecionado
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-serif text-xl font-medium tracking-[0.04em] text-[#171717]">
                  {concept.name}
                </h3>
                <ul className="mt-2.5 space-y-1 text-xs text-[#5C5347]">
                  {concept.highlights.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>

                <div className="mt-4 flex items-center justify-between border-t border-[#D8CBB8]/50 pt-3.5">
                  <div className="flex items-center gap-1.5">
                    {concept.palette.map((hex) => (
                      <span
                        key={hex}
                        className="h-4 w-4 rounded-full border border-[#D8CBB8]"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-[#858585]">
                    {selected ? "Conceito ativo" : "Selecionar"}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
