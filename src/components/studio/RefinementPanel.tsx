"use client";

import { useState } from "react";
import { Sparkles, Clock, AlertCircle } from "lucide-react";
import type { RefinementEntry } from "@/lib/types";
import { formatDatePT } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface RefinementPanelProps {
  refinements: RefinementEntry[];
  onSubmitInstruction: (instruction: string) => void;
}

const SUGGESTIONS = [
  "Substituir a cabeceira por uma versão estofada em bege, adicionar iluminação indireta e utilizar cortinas de tecido premium.",
  "Aumentar o contraste com madeira escura nos móveis e manter roupa de cama em linho marfim.",
  "Suavizar a iluminação para 2700K e acrescentar elementos de arte contemporânea na parede lateral.",
];

export function RefinementPanel({
  refinements,
  onSubmitInstruction,
}: RefinementPanelProps) {
  const [instruction, setInstruction] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = instruction.trim();
    if (!trimmed) return;
    onSubmitInstruction(trimmed);
    setInstruction("");
    setFeedback("Instrução registada no histórico demonstrativo do projeto.");
    window.setTimeout(() => setFeedback(null), 4000);
  };

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4 border-b border-[#D8CBB8]/60 pb-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C5A46D]">
            Refinamento Demonstrativo
          </p>
          <h2 className="mt-1 font-serif text-2xl font-medium text-[#171717]">
            Refinar Design
          </h2>
        </div>
        <Sparkles className="h-4 w-4 text-[#C5A46D]" />
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <label
          htmlFor="refinement-input"
          className="block text-xs text-[#858585]"
        >
          Descreva alterações pretendidas para a proposta atual:
        </label>
        <textarea
          id="refinement-input"
          rows={3}
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="Substituir a cabeceira por uma versão estofada em bege, adicionar iluminação indireta e utilizar cortinas de tecido premium."
          className="w-full rounded-sm border border-[#D8CBB8] bg-white px-3.5 py-2.5 text-sm text-[#171717] placeholder:text-[#858585]/70 focus:border-[#C5A46D] focus:outline-none"
        />

        <div className="flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((item, idx) => (
            <button
              key={item}
              type="button"
              onClick={() => setInstruction(item)}
              className="rounded-sm border border-[#D8CBB8]/80 bg-[#F6F3ED] px-2.5 py-1 text-[11px] text-[#5C5347] transition-colors hover:border-[#C5A46D] hover:text-[#171717] cursor-pointer"
            >
              Sugestão {idx + 1}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <Button type="submit" variant="primary" size="md" disabled={!instruction.trim()}>
            <Sparkles className="h-4 w-4 text-[#C5A46D]" />
            Refinar Design
          </Button>
          {feedback && (
            <span className="text-xs font-medium text-[#8A6D3B]">{feedback}</span>
          )}
        </div>
      </form>

      <div className="mt-4 rounded-sm border border-[#C5A46D]/35 bg-[#C5A46D]/10 p-3 text-[11px] leading-relaxed text-[#5C4E3C]">
        <p className="flex items-start gap-2">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8A6D3B]" />
          Neste protótipo, o refinamento guarda a instrução localmente para demonstração do fluxo criativo, sem alterar a fotografia através de IA real.
        </p>
      </div>

      {refinements.length > 0 && (
        <div className="mt-5 border-t border-[#D8CBB8]/60 pt-4">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#858585]">
            Histórico de refinamentos ({refinements.length})
          </p>
          <ul className="space-y-3">
            {refinements.map((entry) => (
              <li
                key={entry.id}
                className="rounded-sm border border-[#D8CBB8]/60 bg-[#F6F3ED]/60 p-3"
              >
                <p className="text-xs leading-relaxed text-[#171717]">
                  “{entry.instruction}”
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#858585]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDatePT(entry.timestamp)}
                  </span>
                  <span>{entry.note}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
