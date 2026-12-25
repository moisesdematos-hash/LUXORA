"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WizardStepMeta {
  id: number;
  label: string;
  shortLabel: string;
}

export const WIZARD_STEPS: WizardStepMeta[] = [
  { id: 1, label: "Configuração", shortLabel: "Projeto" },
  { id: 2, label: "Fotografia", shortLabel: "Foto" },
  { id: 3, label: "Conceito Visual", shortLabel: "Estilo" },
  { id: 4, label: "Personalização", shortLabel: "Detalhes" },
  { id: 5, label: "Gerar Proposta", shortLabel: "Gerar" },
];

interface WizardStepperProps {
  currentStep: number;
  maxReachedStep: number;
  onStepClick: (step: number) => void;
}

export function WizardStepper({
  currentStep,
  maxReachedStep,
  onStepClick,
}: WizardStepperProps) {
  return (
    <nav aria-label="Etapas de criação" className="overflow-x-auto pb-1">
      <ol className="flex min-w-[540px] items-center justify-between gap-2">
        {WIZARD_STEPS.map((step, index) => {
          const isCompleted = step.id < currentStep;
          const isActive = step.id === currentStep;
          const isClickable = step.id <= maxReachedStep;

          return (
            <li key={step.id} className="flex flex-1 items-center">
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepClick(step.id)}
                className={cn(
                  "flex items-center gap-2.5 rounded-sm px-2 py-1.5 text-left transition-colors",
                  isClickable ? "cursor-pointer" : "cursor-not-allowed opacity-55"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border text-xs font-medium transition-colors",
                    isCompleted
                      ? "border-[#C5A46D] bg-[#C5A46D] text-[#171717]"
                      : isActive
                        ? "border-[#171717] bg-[#171717] text-[#F6F3ED]"
                        : "border-[#D8CBB8] bg-white text-[#858585]"
                  )}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : step.id}
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#858585]">
                    Etapa {step.id}
                  </p>
                  <p
                    className={cn(
                      "whitespace-nowrap text-xs font-medium",
                      isActive ? "text-[#171717]" : "text-[#858585]"
                    )}
                  >
                    {step.label}
                  </p>
                </div>
              </button>

              {index < WIZARD_STEPS.length - 1 && (
                <div
                  className={cn(
                    "mx-2 h-px flex-1",
                    step.id < currentStep ? "bg-[#C5A46D]" : "bg-[#D8CBB8]"
                  )}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
