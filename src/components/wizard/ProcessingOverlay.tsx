"use client";

import { CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { SIMULATION_STEPS } from "@/data/customization";
import { cn } from "@/lib/utils";

interface ProcessingOverlayProps {
  active: boolean;
  currentStepIndex: number;
  conceptName: string;
}

export function ProcessingOverlay({
  active,
  currentStepIndex,
  conceptName,
}: ProcessingOverlayProps) {
  if (!active) return null;

  const progress = Math.min(
    100,
    Math.round(((currentStepIndex + 1) / SIMULATION_STEPS.length) * 100)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/85 p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="A simular geração da proposta"
    >
      <div className="w-full max-w-lg rounded-sm border border-[#C5A46D]/40 bg-[#171717] p-8 text-[#F6F3ED] shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#C5A46D]/50 bg-[#C5A46D]/15 text-[#C5A46D]">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C5A46D]">
              Simulação Demonstrativa
            </p>
            <h3 className="font-serif text-2xl font-medium text-[#F6F3ED]">
              {conceptName}
            </h3>
          </div>
        </div>

        <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-[#C5A46D] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <ol className="mt-6 space-y-3">
          {SIMULATION_STEPS.map((label, idx) => {
            const done = idx < currentStepIndex;
            const current = idx === currentStepIndex;

            return (
              <li
                key={label}
                className={cn(
                  "flex items-center gap-3 text-sm transition-opacity",
                  done || current ? "opacity-100" : "opacity-35"
                )}
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C5A46D]" />
                ) : current ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#C5A46D]" />
                ) : (
                  <span className="h-4 w-4 shrink-0 rounded-full border border-white/25" />
                )}
                <span className={cn(current && "font-medium text-[#F6F3ED]")}>
                  {label}
                </span>
              </li>
            );
          })}
        </ol>

        <p className="mt-6 border-t border-white/10 pt-4 text-[11px] leading-relaxed text-[#858585]">
          Este processo é uma simulação local de protótipo. Nenhuma API paga de IA é utilizada.
        </p>
      </div>
    </div>
  );
}
