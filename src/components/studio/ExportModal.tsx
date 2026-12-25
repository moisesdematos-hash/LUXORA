"use client";

import { Printer, Copy, X, Check } from "lucide-react";
import { useState } from "react";
import type { DesignConcept, Project } from "@/lib/types";
import { STATUS_META, formatDatePT } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  project: Project;
  concept: DesignConcept;
}

export function ExportModal({
  open,
  onClose,
  project,
  concept,
}: ExportModalProps) {
  const { toast } = useToast();
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  if (!open) return null;

  const statusMeta = STATUS_META[project.status];

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      toast(`Cor ${hex} copiada para a área de transferência.`, "info");
      window.setTimeout(() => setCopiedHex(null), 1800);
    } catch {
      toast("Não foi possível copiar automaticamente.", "info");
    }
  };

  const handleCopySummary = async () => {
    const text = [
      `LUXORA HOSPITALITY AI — DOSSIÊ EXECUTIVO`,
      `Projeto: ${project.name}`,
      `Hotel: ${project.hotelName} (${project.category})`,
      `Tipologia: ${project.establishmentType} · ${project.roomType}`,
      `Conceito: ${concept.name}`,
      `Estado: ${statusMeta.label}`,
      `Data: ${formatDatePT(project.updatedAt)}`,
      ``,
      `Descrição:`,
      project.summary,
      ``,
      `Especificações Principais:`,
      `- Cama: ${project.customization.bedType}`,
      `- Cabeceira: ${project.customization.headboard}`,
      `- Paleta: ${project.customization.colorPalette}`,
      `- Pavimento: ${project.customization.flooring}`,
      `- Paredes: ${project.customization.walls}`,
      `- Cortinas: ${project.customization.curtains}`,
      `- Iluminação: ${project.customization.lighting}`,
      `- Mobiliário: ${project.customization.furniture}`,
      `- Decoração: ${project.customization.decor}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      toast("Resumo executivo copiado com sucesso.");
    } catch {
      toast("Não foi possível copiar o resumo neste browser.", "info");
    }
  };

  const specs: Array<[string, string]> = [
    ["01 · Cama", project.customization.bedType],
    ["02 · Cabeceira", project.customization.headboard],
    ["03 · Paleta Cromática", project.customization.colorPalette],
    ["04 · Pavimento", project.customization.flooring],
    ["05 · Paredes", project.customization.walls],
    ["06 · Cortinas", project.customization.curtains],
    ["07 · Iluminação", project.customization.lighting],
    ["08 · Mobiliário", project.customization.furniture],
    ["09 · Elementos Decorativos", project.customization.decor],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/80 p-3 backdrop-blur-sm sm:p-5 print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-label="Exportar apresentação executiva"
    >
      <div className="max-h-[93vh] w-full max-w-5xl overflow-y-auto rounded-sm border border-[#C5A46D]/40 bg-white shadow-2xl print:max-h-none print:max-w-none print:overflow-visible print:border-0 print:shadow-none">
        {/* Sticky toolbar (screen only) */}
        <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#171717] px-5 py-3.5 text-[#F6F3ED] sm:px-7 print:hidden">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C5A46D]">
              Dossiê de Apresentação · Edição Revista
            </p>
            <h3 className="font-serif text-lg font-medium">{project.name}</h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCopySummary}
              className="border border-white/20 text-[#F6F3ED] hover:border-[#C5A46D] hover:bg-white/5 hover:text-[#C5A46D]"
            >
              <Copy className="h-3.5 w-3.5" />
              Copiar Resumo
            </Button>
            <Button
              type="button"
              variant="champagne"
              size="sm"
              onClick={() => window.print()}
            >
              <Printer className="h-3.5 w-3.5" />
              Imprimir / Guardar PDF
            </Button>
            <button
              type="button"
              onClick={onClose}
              className="ml-1 rounded-sm p-1.5 text-[#858585] hover:text-white cursor-pointer"
              aria-label="Fechar pré-visualização"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Cover Header (Editorial dark cover) */}
        <div className="print-avoid-break relative overflow-hidden bg-[#171717] px-8 py-10 text-[#F6F3ED] sm:px-12 sm:py-12">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#C5A46D]/70 bg-[#C5A46D]/10 font-serif text-lg font-semibold text-[#C5A46D]">
                  L
                </span>
                <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A46D]">
                  LUXORA HOSPITALITY AI · Dossiê de Arquitetura
                </p>
              </div>
              <h2 className="mt-5 font-serif text-4xl font-medium leading-tight tracking-[0.01em] sm:text-5xl">
                {project.name}
              </h2>
              <p className="mt-2.5 text-sm text-[#D8CBB8]/85">
                {project.hotelName} · {project.establishmentType} {project.category} · {project.roomType}
              </p>
            </div>

            <div className="shrink-0 border-l border-[#C5A46D]/40 pl-5 text-xs">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#858585]">
                Conceito Aplicado
              </p>
              <p className="mt-1 font-serif text-xl text-[#C5A46D]">{concept.name}</p>
              <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-[#858585]">
                Emissão · Estado
              </p>
              <p className="mt-1 text-[#F6F3ED]">
                {formatDatePT(project.updatedAt)} · {statusMeta.label}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-9 px-8 py-9 sm:px-12 sm:py-10">
          {/* Narrative */}
          <section className="print-avoid-break grid grid-cols-1 gap-6 border-b border-[#D8CBB8]/70 pb-8 md:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
                01 · Visão Criativa
              </p>
              <p className="mt-3 font-serif text-2xl font-medium leading-snug text-[#171717]">
                {project.summary}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-[#858585]">
                {concept.description}
              </p>
            </div>

            {/* Interactive HEX Palette */}
            <div className="rounded-sm border border-[#D8CBB8]/80 bg-[#F6F3ED]/60 p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#858585]">
                Paleta de Assinatura
              </p>
              <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                {concept.palette.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => handleCopyHex(hex)}
                    className="flex items-center gap-2.5 rounded-sm border border-[#D8CBB8]/80 bg-white px-2.5 py-2 text-left transition-colors hover:border-[#C5A46D] cursor-pointer"
                    title="Clique para copiar o código hexadecimal"
                  >
                    <span
                      className="h-6 w-6 shrink-0 rounded-sm border border-[#D8CBB8]"
                      style={{ backgroundColor: hex }}
                    />
                    <span className="font-mono text-[11px] text-[#171717]">
                      {copiedHex === hex ? (
                        <span className="inline-flex items-center gap-1 text-[#8A6D3B]">
                          <Check className="h-3 w-3" /> Copiado
                        </span>
                      ) : (
                        hex
                      )}
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[10px] text-[#858585]">
                Ideal para: {concept.idealFor}.
              </p>
            </div>
          </section>

          {/* Before / After Plates */}
          <section className="print-avoid-break space-y-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
              02 · Estudo Comparativo Antes & Depois
            </p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <figure className="overflow-hidden rounded-sm border border-[#D8CBB8]">
                <img
                  src={project.originalImage}
                  alt="Estado original"
                  className="aspect-[16/10] w-full object-cover"
                />
                <figcaption className="flex items-center justify-between bg-[#F6F3ED] px-4 py-2.5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#858585]">
                    Prancha A · Estado Atual
                  </span>
                  <span className="text-[10px] text-[#858585]">Original preservado</span>
                </figcaption>
              </figure>
              <figure className="overflow-hidden rounded-sm border border-[#C5A46D]">
                <img
                  src={project.proposedImage}
                  alt={`Proposta ${concept.name}`}
                  className="aspect-[16/10] w-full object-cover"
                />
                <figcaption className="flex items-center justify-between bg-[#171717] px-4 py-2.5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
                    Prancha B · {concept.name}
                  </span>
                  <span className="text-[10px] text-[#D8CBB8]/80">Proposta demonstrativa</span>
                </figcaption>
              </figure>
            </div>
          </section>

          {/* Technical Specification Matrix */}
          <section className="print-avoid-break space-y-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
              03 · Caderno de Materiais & Especificações
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {specs.map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-sm border border-[#D8CBB8]/70 bg-[#F6F3ED]/45 p-3.5"
                >
                  <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#858585]">
                    {label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#171717]">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Notes & Refinements */}
          {(project.customization.additionalNotes || project.refinements.length > 0) && (
            <section className="print-avoid-break space-y-3 border-t border-[#D8CBB8]/60 pt-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
                04 · Notas & Histórico de Refinamento
              </p>
              {project.customization.additionalNotes && (
                <p className="rounded-sm border border-[#D8CBB8]/70 bg-white p-3.5 text-xs leading-relaxed text-[#171717]">
                  <strong className="uppercase tracking-[0.1em] text-[#858585]">
                    Briefing adicional:{" "}
                  </strong>
                  {project.customization.additionalNotes}
                </p>
              )}
              {project.refinements.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-start justify-between gap-2 rounded-sm border border-[#D8CBB8]/60 bg-[#F6F3ED]/50 p-3 text-xs"
                >
                  <p className="text-[#171717]">“{entry.instruction}”</p>
                  <span className="shrink-0 text-[10px] text-[#858585]">
                    {formatDatePT(entry.timestamp)}
                  </span>
                </div>
              ))}
            </section>
          )}

          {/* Editorial Footer */}
          <footer className="print-avoid-break flex flex-wrap items-end justify-between gap-4 border-t border-[#D8CBB8] pt-6">
            <div>
              <p className="font-serif text-lg tracking-[0.14em] text-[#171717]">
                LUXORA <span className="text-[#C5A46D]">HOSPITALITY AI</span>
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-[#858585]">
                Documento demonstrativo · A proposta visual é ilustrativa e preserva a arquitetura base.
              </p>
            </div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#858585]">
              Ref. {project.id.slice(-8).toUpperCase()}
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
