"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Building2, Palette, Plus, Presentation, ExternalLink } from "lucide-react";
import type { ConceptId, Project } from "@/lib/types";
import { DESIGN_CONCEPTS, getConceptById } from "@/data/concepts";
import { loadProjects, saveProjects, syncProjectsFromCloud } from "@/lib/storage";
import { STATUS_META, cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { HotelDossierModal } from "./HotelDossierModal";

interface HotelGroup {
  hotelName: string;
  projects: Project[];
  dominantConceptId: ConceptId;
}

export function HotelsPortfolio() {
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedConceptByHotel, setSelectedConceptByHotel] = useState<
    Record<string, ConceptId>
  >({});
  const [dossierHotel, setDossierHotel] = useState<HotelGroup | null>(null);

  useEffect(() => {
    setProjects(loadProjects());
    void syncProjectsFromCloud().then((remote) => setProjects(remote));
  }, []);

  const groups = useMemo<HotelGroup[]>(() => {
    const map = new Map<string, Project[]>();
    for (const p of projects) {
      const key = p.hotelName.trim() || "Hotel sem nome";
      const list = map.get(key) ?? [];
      list.push(p);
      map.set(key, list);
    }

    return Array.from(map.entries()).map(([hotelName, list]) => {
      const counts = new Map<ConceptId, number>();
      for (const p of list) {
        counts.set(p.conceptId, (counts.get(p.conceptId) ?? 0) + 1);
      }
      let dominant: ConceptId = list[0]?.conceptId ?? "champagne-elegance";
      let max = 0;
      for (const [cid, c] of counts.entries()) {
        if (c > max) {
          max = c;
          dominant = cid;
        }
      }
      return { hotelName, projects: list, dominantConceptId: dominant };
    });
  }, [projects]);

  const handleApplyBrandIdentity = (hotelName: string, conceptId: ConceptId) => {
    const concept = getConceptById(conceptId);
    const updated = projects.map((p) =>
      p.hotelName.trim() === hotelName
        ? {
            ...p,
            conceptId,
            proposedImage: concept.image,
            updatedAt: new Date().toISOString(),
          }
        : p
    );
    saveProjects(updated);
    setProjects(updated);
    toast(
      `Identidade "${concept.name}" aplicada a todos os espaços de ${hotelName}.`
    );
  };

  return (
    <div className="animate-luxora-in space-y-8">
      <PageHeader
        eyebrow="Brand Identity & Multi-Room Engine"
        title="Hotéis & Suites"
        description="Gerir cada empreendimento como um projeto único: aplique a mesma identidade visual a todos os quartos e exporte um único dossiê executivo para investidores."
        actions={
          <Link href="/novo-projeto">
            <Button variant="champagne" size="md">
              <Plus className="h-4 w-4" />
              Novo Quarto
            </Button>
          </Link>
        }
      />

      {groups.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="font-serif text-2xl font-medium text-[#171717]">
            Ainda não existem hotéis registados
          </p>
          <p className="mt-1.5 text-sm text-[#858585]">
            Crie um projeto para começar a agrupar quartos por empreendimento.
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {groups.map((group) => {
            const chosenConceptId =
              selectedConceptByHotel[group.hotelName] ?? group.dominantConceptId;
            const brandConcept = getConceptById(chosenConceptId);
            const first = group.projects[0];

            return (
              <Card key={group.hotelName} className="overflow-hidden">
                {/* Hotel header */}
                <div className="flex flex-col gap-5 border-b border-[#D8CBB8]/70 bg-[#171717] p-6 text-[#F6F3ED] lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-[#C5A46D]/60 bg-[#C5A46D]/10 text-[#C5A46D]">
                      <Building2 className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C5A46D]">
                        {first.establishmentType} · {first.category} · {group.projects.length}{" "}
                        {group.projects.length === 1 ? "espaço" : "espaços"}
                      </p>
                      <h2 className="mt-1 font-serif text-3xl font-medium">
                        {group.hotelName}
                      </h2>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/novo-projeto?hotel=${encodeURIComponent(
                        group.hotelName
                      )}&conceito=${brandConcept.id}`}
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        className="border border-white/20 text-[#F6F3ED] hover:border-[#C5A46D] hover:bg-white/5 hover:text-[#C5A46D]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Adicionar quarto
                      </Button>
                    </Link>
                    <Button
                      type="button"
                      variant="champagne"
                      size="sm"
                      onClick={() => setDossierHotel(group)}
                    >
                      <Presentation className="h-3.5 w-3.5" />
                      Dossiê do Hotel
                    </Button>
                  </div>
                </div>

                {/* Brand Identity Engine Bar */}
                <div className="flex flex-col gap-3 border-b border-[#D8CBB8]/60 bg-[#F6F3ED]/70 px-6 py-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-2.5 text-xs text-[#5C5347]">
                    <Palette className="h-4 w-4 text-[#C5A46D]" />
                    <span className="font-semibold uppercase tracking-[0.12em] text-[#171717]">
                      Brand Identity Engine:
                    </span>
                    <span className="hidden sm:inline">
                      Aplicar identidade uniforme a todos os quartos
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Selecionar identidade para ${group.hotelName}`}
                      value={chosenConceptId}
                      onChange={(e) =>
                        setSelectedConceptByHotel((prev) => ({
                          ...prev,
                          [group.hotelName]: e.target.value as ConceptId,
                        }))
                      }
                      className="rounded-sm border border-[#D8CBB8] bg-white px-3 py-1.5 text-xs text-[#171717] focus:border-[#C5A46D] focus:outline-none"
                    >
                      {DESIGN_CONCEPTS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() =>
                        handleApplyBrandIdentity(group.hotelName, chosenConceptId)
                      }
                    >
                      Unificar quartos
                    </Button>
                  </div>
                </div>

                {/* Rooms grid */}
                <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
                  {group.projects.map((project) => {
                    const concept = getConceptById(project.conceptId);
                    const statusMeta = STATUS_META[project.status];

                    return (
                      <Link
                        key={project.id}
                        href={`/projetos/${project.id}`}
                        className="group flex flex-col overflow-hidden rounded-sm border border-[#D8CBB8]/80 bg-white transition-all hover:border-[#C5A46D]"
                      >
                        <div className="relative aspect-[16/10] bg-[#171717]">
                          <img
                            src={project.proposedImage}
                            alt={project.name}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                          <Badge
                            className={cn(
                              "absolute left-2.5 top-2.5 backdrop-blur-sm",
                              statusMeta.className
                            )}
                          >
                            {statusMeta.label}
                          </Badge>
                        </div>
                        <div className="flex flex-1 items-end justify-between gap-3 p-4">
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C5A46D]">
                              {concept.name}
                            </p>
                            <h3 className="mt-0.5 truncate font-serif text-lg font-medium text-[#171717]">
                              {project.name}
                            </h3>
                            <p className="text-[11px] text-[#858585]">
                              {project.roomType}
                            </p>
                          </div>
                          <ExternalLink className="h-4 w-4 shrink-0 text-[#858585] transition-colors group-hover:text-[#C5A46D]" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {dossierHotel && (
        <HotelDossierModal
          open={Boolean(dossierHotel)}
          onClose={() => setDossierHotel(null)}
          hotelName={dossierHotel.hotelName}
          projects={dossierHotel.projects}
          brandConcept={getConceptById(dossierHotel.dominantConceptId)}
        />
      )}
    </div>
  );
}
