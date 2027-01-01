"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { DesignConcept, Project } from "@/lib/types";
import { getMaintenancePlanForRoom } from "@/data/maintenance";
import { formatDatePT, cn } from "@/lib/utils";
import { BeforeAfterSlider } from "./BeforeAfterSlider";

interface PitchModeModalProps {
  open: boolean;
  onClose: () => void;
  project: Project;
  concept: DesignConcept;
}

const TOTAL_SLIDES = 4;

export function PitchModeModal({
  open,
  onClose,
  project,
  concept,
}: PitchModeModalProps) {
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (!open) return;
    setSlide(0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1));
      if (e.key === "ArrowLeft") setSlide((s) => Math.max(0, s - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const maintenance = getMaintenancePlanForRoom(project.roomType);

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col bg-[#111112] text-[#F6F3ED]"
      role="dialog"
      aria-modal="true"
      aria-label="Modo Apresentação Pitch Mode"
    >
      {/* Top minimal chrome */}
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-sm border border-[#C5A46D]/60 bg-[#C5A46D]/10 font-serif text-sm font-semibold text-[#C5A46D]">
            L
          </span>
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#C5A46D]">
            Pitch Mode · {project.hotelName}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 px-3 py-1.5 text-xs text-[#D8CBB8] hover:border-[#C5A46D] hover:text-[#C5A46D] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          Sair (Esc)
        </button>
      </div>

      {/* Slides */}
      <div className="flex flex-1 items-center justify-center overflow-y-auto px-6 py-8 sm:px-12">
        {slide === 0 && (
          <div className="animate-luxora-in mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C5A46D]">
                Apresentação Executiva · {concept.name}
              </p>
              <h1 className="mt-4 font-serif text-5xl font-medium leading-[1.08] sm:text-6xl">
                {project.name}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#D8CBB8]/85">
                {project.summary}
              </p>
              <div className="mt-8 flex items-center gap-4 text-xs uppercase tracking-[0.14em] text-[#858585]">
                <span>{project.roomType}</span>
                <span>·</span>
                <span>{project.category}</span>
                <span>·</span>
                <span>{formatDatePT(project.updatedAt)}</span>
              </div>
            </div>
            <div className="overflow-hidden rounded-sm border border-[#C5A46D]/50 shadow-2xl">
              <img
                src={project.proposedImage}
                alt={project.name}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        )}

        {slide === 1 && (
          <div className="animate-luxora-in mx-auto w-full max-w-5xl space-y-4">
            <p className="text-center text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C5A46D]">
              Slide 02 · Transformação Antes &amp; Depois
            </p>
            <BeforeAfterSlider
              beforeImage={project.originalImage}
              afterImage={project.proposedImage}
              beforeLabel="Antes · Original"
              afterLabel={`Depois · ${concept.name}`}
            />
          </div>
        )}

        {slide === 2 && (
          <div className="animate-luxora-in mx-auto w-full max-w-5xl space-y-8">
            <div className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C5A46D]">
                Slide 03 · Identidade &amp; Caderno de Materiais
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium">
                {concept.name}
              </h2>
              <div className="mt-4 flex justify-center gap-3">
                {concept.palette.map((hex) => (
                  <div key={hex} className="flex items-center gap-2 rounded-sm border border-white/15 bg-white/5 px-3 py-1.5">
                    <span
                      className="h-4 w-4 rounded-sm"
                      style={{ backgroundColor: hex }}
                    />
                    <span className="font-mono text-xs text-[#D8CBB8]">{hex}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                ["Cama", project.customization.bedType],
                ["Cabeceira", project.customization.headboard],
                ["Paleta", project.customization.colorPalette],
                ["Pavimento", project.customization.flooring],
                ["Paredes", project.customization.walls],
                ["Cortinas", project.customization.curtains],
                ["Iluminação", project.customization.lighting],
                ["Mobiliário", project.customization.furniture],
                ["Decoração", project.customization.decor],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="rounded-sm border border-white/10 bg-white/[0.04] p-4"
                >
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#C5A46D]">
                    {label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#F6F3ED]/90">
                    {val}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {slide === 3 && (
          <div className="animate-luxora-in mx-auto w-full max-w-4xl space-y-6">
            <div className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C5A46D]">
                Slide 04 · Manutenção &amp; Segurança
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium">
                {project.roomType}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {maintenance.map((t) => (
                <div
                  key={t.id}
                  className="rounded-sm border border-white/15 bg-white/[0.04] p-5"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
                    {t.frequency}
                  </p>
                  <p className="mt-1.5 font-serif text-xl font-medium">
                    {t.title}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#D8CBB8]/80">
                    {t.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom keynote navigation */}
      <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
        <button
          type="button"
          disabled={slide === 0}
          onClick={() => setSlide((s) => Math.max(0, s - 1))}
          className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 px-4 py-2 text-xs text-[#F6F3ED] disabled:opacity-30 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          Anterior
        </button>

        <div className="flex items-center gap-2">
          {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSlide(idx)}
              aria-label={`Ir para slide ${idx + 1}`}
              className={cn(
                "h-2 rounded-full transition-all cursor-pointer",
                slide === idx ? "w-8 bg-[#C5A46D]" : "w-2 bg-white/30 hover:bg-white/60"
              )}
            />
          ))}
        </div>

        <button
          type="button"
          disabled={slide === TOTAL_SLIDES - 1}
          onClick={() => setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1))}
          className="inline-flex items-center gap-1.5 rounded-sm bg-[#C5A46D] px-4 py-2 text-xs font-semibold text-[#171717] disabled:opacity-30 cursor-pointer"
        >
          Seguinte
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
