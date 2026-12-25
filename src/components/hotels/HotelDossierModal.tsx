"use client";

import { Printer, Copy, X } from "lucide-react";
import type { DesignConcept, Project } from "@/lib/types";
import { getConceptById } from "@/data/concepts";
import { STATUS_META, formatDatePT } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

interface HotelDossierModalProps {
  open: boolean;
  onClose: () => void;
  hotelName: string;
  projects: Project[];
  brandConcept: DesignConcept;
}

export function HotelDossierModal({
  open,
  onClose,
  hotelName,
  projects,
  brandConcept,
}: HotelDossierModalProps) {
  const { toast } = useToast();
  if (!open) return null;

  const first = projects[0];
  const category = first?.category ?? "5 estrelas";
  const establishmentType = first?.establishmentType ?? "Hotel";

  const handleCopyPitch = async () => {
    const lines = [
      `LUXORA HOSPITALITY AI — DOSSIÊ DO EMPREENDIMENTO`,
      `Hotel: ${hotelName} (${establishmentType} · ${category})`,
      `Conceito de Identidade: ${brandConcept.name}`,
      `Total de espaços incluídos: ${projects.length}`,
      ``,
      `Espaços / Categorias:`,
      ...projects.map(
        (p, idx) =>
          `${idx + 1}. ${p.name} (${p.roomType}) — ${getConceptById(p.conceptId).name} [${STATUS_META[p.status].label}]`
      ),
      ``,
      `Paleta de assinatura: ${brandConcept.palette.join(" · ")}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      toast("Resumo executivo do hotel copiado.");
    } catch {
      toast("Não foi possível copiar neste browser.", "info");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/80 p-3 backdrop-blur-sm sm:p-5 print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-label={`Dossiê do hotel ${hotelName}`}
    >
      <div className="max-h-[93vh] w-full max-w-5xl overflow-y-auto rounded-sm border border-[#C5A46D]/40 bg-white shadow-2xl print:max-h-none print:max-w-none print:overflow-visible print:border-0 print:shadow-none">
        {/* Toolbar */}
        <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#171717] px-5 py-3.5 text-[#F6F3ED] sm:px-7 print:hidden">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C5A46D]">
              Hospitality Presentation · Multi-Room Dossier
            </p>
            <h3 className="font-serif text-lg font-medium">{hotelName}</h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCopyPitch}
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
              Imprimir / PDF
            </Button>
            <button
              type="button"
              onClick={onClose}
              className="ml-1 rounded-sm p-1.5 text-[#858585] hover:text-white cursor-pointer"
              aria-label="Fechar dossiê"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Cover */}
        <div className="print-avoid-break bg-[#171717] px-8 py-10 text-[#F6F3ED] sm:px-12 sm:py-12">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#C5A46D]/70 bg-[#C5A46D]/10 font-serif text-lg font-semibold text-[#C5A46D]">
                  L
                </span>
                <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A46D]">
                  Dossiê de Investimento · Hotelaria 5 Estrelas
                </p>
              </div>
              <h2 className="mt-5 font-serif text-4xl font-medium sm:text-5xl">
                {hotelName}
              </h2>
              <p className="mt-2 text-sm text-[#D8CBB8]/85">
                {establishmentType} · {category} · {projects.length}{" "}
                {projects.length === 1 ? "espaço incluído" : "espaços incluídos"}
              </p>
            </div>
            <div className="border-l border-[#C5A46D]/40 pl-5">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#858585]">
                Identidade Visual
              </p>
              <p className="mt-1 font-serif text-xl text-[#C5A46D]">
                {brandConcept.name}
              </p>
              <div className="mt-2.5 flex items-center gap-1.5">
                {brandConcept.palette.map((hex) => (
                  <span
                    key={hex}
                    className="h-4 w-4 rounded-full border border-white/25"
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Multi-room plates */}
        <div className="space-y-8 px-8 py-9 sm:px-12">
          <div className="border-b border-[#D8CBB8]/70 pb-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
              Direção de Arte Unificada
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#5C5347]">
              {brandConcept.description}
            </p>
          </div>

          <div className="space-y-7">
            {projects.map((project, idx) => {
              const roomConcept = getConceptById(project.conceptId);
              const statusMeta = STATUS_META[project.status];

              return (
                <section
                  key={project.id}
                  className="print-avoid-break rounded-sm border border-[#D8CBB8]/80 bg-[#F6F3ED]/40 p-5"
                >
                  <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-[#D8CBB8]/60 pb-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
                        Espaço {String(idx + 1).padStart(2, "0")} · {project.roomType}
                      </p>
                      <h3 className="font-serif text-2xl font-medium text-[#171717]">
                        {project.name}
                      </h3>
                    </div>
                    <p className="text-[11px] text-[#858585]">
                      {roomConcept.name} · {statusMeta.label} · {formatDatePT(project.updatedAt)}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="overflow-hidden rounded-sm border border-[#D8CBB8]">
                      <img
                        src={project.originalImage}
                        alt={`Antes — ${project.name}`}
                        className="aspect-[16/10] w-full object-cover"
                      />
                      <p className="bg-white px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#858585]">
                        Antes · Estado Atual
                      </p>
                    </div>
                    <div className="overflow-hidden rounded-sm border border-[#C5A46D]">
                      <img
                        src={project.proposedImage}
                        alt={`Depois — ${project.name}`}
                        className="aspect-[16/10] w-full object-cover"
                      />
                      <p className="bg-[#171717] px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#C5A46D]">
                        Depois · {roomConcept.name}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#5C5347]">
                    {project.summary}
                  </p>
                </section>
              );
            })}
          </div>

          <footer className="print-avoid-break flex flex-wrap items-center justify-between gap-3 border-t border-[#D8CBB8] pt-5 text-[10px] uppercase tracking-[0.14em] text-[#858585]">
            <span>LUXORA HOSPITALITY AI · Apresentação Multi-Quarto</span>
            <span>Protótipo executivo para investidores e parceiros</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
