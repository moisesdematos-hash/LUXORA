"use client";

import { useEffect, useState } from "react";
import { Presentation, ExternalLink, FileText, Sparkles } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/lib/types";
import { getConceptById } from "@/data/concepts";
import { loadProjects, syncProjectsFromCloud } from "@/lib/storage";
import { formatDatePT, STATUS_META } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ExportModal } from "@/components/studio/ExportModal";

export default function ApresentacoesPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selected, setSelected] = useState<Project | null>(null);

  useEffect(() => {
    setProjects(loadProjects());
    void syncProjectsFromCloud().then((remote) => setProjects(remote));
  }, []);

  const presentedCount = projects.filter((p) => p.status === "apresentado").length;
  const completedCount = projects.filter((p) => p.status === "concluido").length;

  return (
    <div className="animate-luxora-in space-y-8">
      <PageHeader
        eyebrow="Dossiês Executivos · Edição Revista"
        title="Apresentações"
        description="Gere dossiês editoriais prontos para impressão ou exportação em PDF, com capa escura de assinatura, pranchas Antes & Depois, paleta copiável e caderno de especificações."
      />

      {/* Editorial summary strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#C5A46D]/40 bg-[#C5A46D]/10 text-[#C5A46D]">
            <FileText className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#858585]">
              Dossiês Disponíveis
            </p>
            <p className="font-serif text-3xl font-medium text-[#171717]">
              {String(projects.length).padStart(2, "0")}
            </p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#C5A46D]/40 bg-[#C5A46D]/10 text-[#C5A46D]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#858585]">
              Prontos a Exportar
            </p>
            <p className="font-serif text-3xl font-medium text-[#171717]">
              {String(completedCount + presentedCount).padStart(2, "0")}
            </p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 bg-[#171717] p-5 text-[#F6F3ED]">
          <span className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#C5A46D]/60 bg-[#C5A46D]/15 text-[#C5A46D]">
            <Presentation className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#C5A46D]">
              Formato A4 · PDF
            </p>
            <p className="mt-0.5 text-xs text-[#D8CBB8]/85">
              Impressão otimizada sem barra lateral
            </p>
          </div>
        </Card>
      </div>

      {/* Presentation cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {projects.map((project) => {
          const concept = getConceptById(project.conceptId);
          const statusMeta = STATUS_META[project.status];

          return (
            <Card
              key={project.id}
              className="group overflow-hidden transition-all duration-200 hover:border-[#C5A46D]/70 hover:shadow-[0_8px_24px_rgba(23,23,23,0.06)]"
            >
              <div className="grid grid-cols-2 gap-px bg-[#D8CBB8]/60">
                <div className="relative aspect-[16/10] bg-[#171717]">
                  <img
                    src={project.originalImage}
                    alt="Original"
                    className="h-full w-full object-cover opacity-90"
                  />
                  <span className="absolute bottom-2 left-2 rounded-sm bg-[#171717]/80 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-[#F6F3ED]">
                    Antes
                  </span>
                </div>
                <div className="relative aspect-[16/10] bg-[#171717]">
                  <img
                    src={project.proposedImage}
                    alt={project.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-2 right-2 rounded-sm bg-[#171717]/80 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-[#C5A46D]">
                    Depois
                  </span>
                </div>
              </div>

              <div className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
                    {concept.name}
                  </p>
                  <Badge className={statusMeta.className}>{statusMeta.label}</Badge>
                </div>

                <h2 className="mt-1.5 font-serif text-2xl font-medium text-[#171717]">
                  {project.name}
                </h2>
                <p className="mt-0.5 text-xs text-[#858585]">
                  {project.hotelName} · {project.category} · {formatDatePT(project.updatedAt)}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#D8CBB8]/50 pt-4">
                  <Button
                    type="button"
                    variant="champagne"
                    size="sm"
                    onClick={() => setSelected(project)}
                    className="flex-1"
                  >
                    <Presentation className="h-3.5 w-3.5" />
                    Abrir Dossiê Executivo
                  </Button>
                  <Link href={`/projetos/${project.id}`}>
                    <Button variant="secondary" size="sm">
                      <ExternalLink className="h-3.5 w-3.5" />
                      Estúdio
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {selected && (
        <ExportModal
          open={Boolean(selected)}
          onClose={() => setSelected(null)}
          project={selected}
          concept={getConceptById(selected.conceptId)}
        />
      )}
    </div>
  );
}
