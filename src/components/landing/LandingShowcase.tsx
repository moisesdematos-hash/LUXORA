"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DESIGN_CONCEPTS } from "@/data/concepts";
import { BeforeAfterSlider } from "@/components/studio/BeforeAfterSlider";
import { cn } from "@/lib/utils";

export function LandingShowcase() {
  const [selectedId, setSelectedId] = useState(DESIGN_CONCEPTS[0].id);
  const active =
    DESIGN_CONCEPTS.find((c) => c.id === selectedId) ?? DESIGN_CONCEPTS[0];

  return (
    <section
      id="transformacao"
      className="mx-auto max-w-[1320px] px-6 py-20 sm:px-10 sm:py-24"
    >
      <div className="mb-9 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C5A46D]">
            Comparação Interativa em Tempo Real
          </p>
          <h2 className="mt-2 font-serif text-4xl font-medium leading-tight text-[#171717] sm:text-5xl">
            Do espaço standard ao ambiente de assinatura.
          </h2>
        </div>

        {/* Concept switcher pills */}
        <div className="flex flex-wrap gap-1.5">
          {DESIGN_CONCEPTS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={cn(
                "rounded-sm border px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer",
                selectedId === c.id
                  ? "border-[#171717] bg-[#171717] text-[#C5A46D]"
                  : "border-[#D8CBB8] bg-white text-[#858585] hover:border-[#C5A46D] hover:text-[#171717]"
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <BeforeAfterSlider
        beforeImage="/images/room-before.jpg"
        afterImage={active.image}
        beforeLabel="Antes · Quarto Standard"
        afterLabel={`Depois · ${active.name}`}
      />

      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-sm border border-[#D8CBB8]/80 bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
            Conceito selecionado · {active.name}
          </p>
          <p className="mt-1 text-sm text-[#5C5347]">{active.description}</p>
        </div>
        <Link
          href={`/novo-projeto?conceito=${active.id}`}
          className="inline-flex shrink-0 items-center gap-2 rounded-sm bg-[#171717] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F6F3ED] transition-colors hover:bg-[#C5A46D] hover:text-[#171717]"
        >
          Aplicar este estilo
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
