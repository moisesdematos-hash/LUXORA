"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Shuffle,
  Presentation,
  X,
  Columns2,
  SlidersHorizontal,
  Sun,
  Sunset,
  Moon,
  Sparkles,
  Undo2,
  Redo2,
  Download,
  PlayCircle,
} from "lucide-react";
import type { Project } from "@/lib/types";
import { DESIGN_CONCEPTS, getConceptById } from "@/data/concepts";
import { getProjectById, updateProject } from "@/lib/storage";
import { STATUS_META, formatDatePT, cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import {
  ElementStudioPanel,
  type FocusRegion,
} from "./ElementStudioPanel";
import { RefinementPanel } from "./RefinementPanel";
import { BudgetEstimator } from "./BudgetEstimator";
import { MaintenanceChecklist } from "./MaintenanceChecklist";
import { PitchModeModal } from "./PitchModeModal";
import { ExportModal } from "./ExportModal";

type LightingMood = "day" | "golden" | "evening" | "crystal";

const MOOD_PRESETS: Record<
  LightingMood,
  { label: string; filter: string; icon: React.ComponentType<{ className?: string }> }
> = {
  day: {
    label: "Dia",
    filter: "brightness(1.03) saturate(1.0)",
    icon: Sun,
  },
  golden: {
    label: "Entardecer",
    filter: "sepia(0.14) brightness(0.98) saturate(1.08) contrast(1.03)",
    icon: Sunset,
  },
  evening: {
    label: "Noite",
    filter: "sepia(0.18) brightness(0.84) contrast(1.1) saturate(1.04)",
    icon: Moon,
  },
  crystal: {
    label: "Cristal",
    filter: "brightness(1.06) contrast(1.08) saturate(1.02)",
    icon: Sparkles,
  },
};

interface StudioViewProps {
  projectId: string;
}

export function StudioView({ projectId }: StudioViewProps) {
  const { toast } = useToast();
  const [project, setProject] = useState<Project | null | undefined>(undefined);
  const [viewMode, setViewMode] = useState<"slider" | "split" | "compare">("slider");
  const [compareBConceptId, setCompareBConceptId] = useState<string>("modern-prestige");
  const [toolMode, setToolMode] = useState<"compare" | "select">("compare");
  const [focusRegion, setFocusRegion] = useState<FocusRegion | null>(null);
  const [mood, setMood] = useState<LightingMood>("day");
  const [expandedOpen, setExpandedOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [pitchOpen, setPitchOpen] = useState(false);
  const [isApplyingAi, setIsApplyingAi] = useState(false);

  // Undo / Redo image stack
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(0);

  useEffect(() => {
    const found = getProjectById(projectId);
    setProject(found ?? null);
    if (found) {
      setHistory([found.proposedImage]);
      setHistoryIndex(0);
    }
  }, [projectId]);

  if (project === undefined) {
    return (
      <Card className="p-10 text-sm text-[#858585]">
        A carregar estúdio de visualização...
      </Card>
    );
  }

  if (project === null) {
    return (
      <Card className="p-10 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C5A46D]">
          Projeto não encontrado
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#171717]">
          Não foi possível abrir este projeto
        </h1>
        <p className="mt-2 text-sm text-[#858585]">
          O projeto pode ter sido removido do armazenamento local deste navegador.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/projetos">
            <Button variant="primary">Ir para Meus Projetos</Button>
          </Link>
          <Link href="/novo-projeto">
            <Button variant="secondary">Criar Novo Projeto</Button>
          </Link>
        </div>
      </Card>
    );
  }

  const concept = getConceptById(project.conceptId);
  const statusMeta = STATUS_META[project.status];
  const moodFilter = MOOD_PRESETS[mood].filter;

  const pushImageHistory = (imgUrl: string) => {
    setHistory((prev) => {
      const sliced = prev.slice(0, historyIndex + 1);
      return [...sliced, imgUrl];
    });
    setHistoryIndex((prev) => prev + 1);
  };

  const applyHistoryImage = (index: number) => {
    const imgUrl = history[index];
    if (!imgUrl) return;
    setHistoryIndex(index);
    const updated: Project = {
      ...project,
      proposedImage: imgUrl,
      updatedAt: new Date().toISOString(),
    };
    updateProject(updated);
    setProject(updated);
  };

  const handleSave = () => {
    const updated: Project = {
      ...project,
      updatedAt: new Date().toISOString(),
    };
    updateProject(updated);
    setProject(updated);
    toast("Projeto guardado localmente com sucesso.");
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = project.proposedImage;
    link.download = `${project.name.toLowerCase().replace(/\s+/g, "-")}-luxora.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast("Transferência iniciada.", "info");
  };

  const handleSelectImage = (imageUrl: string, label: string) => {
    const updated: Project = {
      ...project,
      proposedImage: imageUrl,
      updatedAt: new Date().toISOString(),
    };
    pushImageHistory(imageUrl);
    updateProject(updated);
    setProject(updated);
    toast(`${label} aplicada ao estúdio.`, "info");
  };

  const handleNewVariation = () => {
    const nextIndex = (project.variationIndex + 1) % DESIGN_CONCEPTS.length;
    const nextConcept = DESIGN_CONCEPTS[nextIndex];
    const updated: Project = {
      ...project,
      conceptId: nextConcept.id,
      proposedImage: nextConcept.image,
      variationIndex: nextIndex,
      updatedAt: new Date().toISOString(),
    };
    pushImageHistory(nextConcept.image);
    updateProject(updated);
    setProject(updated);
    toast(`Nova variação demonstrativa: ${nextConcept.name}.`, "info");
  };

  const handleRefinement = async (instruction: string, categoryLabel?: string) => {
    setIsApplyingAi(true);
    let nextImage = project.proposedImage;
    let isDemo = project.isDemo ?? true;
    let note = "Registado localmente em modo demonstrativo.";

    const regionHint =
      focusRegion && focusRegion.w > 3 && focusRegion.h > 3
        ? ` (foco na região aproximada x:${Math.round(focusRegion.x)}%, y:${Math.round(
            focusRegion.y
          )}%, largura:${Math.round(focusRegion.w)}%, altura:${Math.round(
            focusRegion.h
          )}%)`
        : "";
    const composedInstruction = `${
      categoryLabel ? `[${categoryLabel}] ` : ""
    }${instruction}${regionHint}`;

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conceptId: project.conceptId,
          roomType: project.roomType,
          category: project.category,
          establishmentType: project.establishmentType,
          desiredStyle: project.desiredStyle,
          originalImage: project.originalImage,
          customization: project.customization,
          refinementInstruction: composedInstruction,
        }),
      });

      if (res.ok) {
        const result = (await res.json()) as {
          imageUrl?: string;
          mode?: "live" | "demo";
          providerUsed?: string;
          attempts?: Array<{ provider: string; ok: boolean; reason?: string }>;
        };
        if (result.mode === "live" && result.imageUrl) {
          nextImage = result.imageUrl;
          isDemo = false;
          pushImageHistory(nextImage);
          note = `Atualizado por IA via ${(result.providerUsed ?? "API").toUpperCase()}.`;
        } else {
          const failedLive = result.attempts?.find(
            (a) => !a.ok && a.reason && a.reason !== "Chave não configurada"
          );
          if (failedLive?.reason) {
            note = `Fallback demo: ${failedLive.reason}`;
          }
        }
      }
    } catch {
      // Keep local demonstrative fallback
    } finally {
      setIsApplyingAi(false);
    }

    const updated: Project = {
      ...project,
      proposedImage: nextImage,
      isDemo,
      updatedAt: new Date().toISOString(),
      refinements: [
        {
          id: `ref-${Date.now()}`,
          instruction: composedInstruction,
          timestamp: new Date().toISOString(),
          note,
        },
        ...project.refinements,
      ],
    };
    updateProject(updated);
    setProject(updated);
    toast(
      note.startsWith("Atualizado por IA")
        ? note
        : `Instrução registada (${note})`,
      note.startsWith("Atualizado por IA") ? "success" : "info"
    );
  };

  return (
    <div className="animate-luxora-in space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/projetos"
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#858585] transition-colors hover:text-[#171717]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar aos Projetos
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            className={
              project.isDemo
                ? "border-[#D8CBB8] bg-white text-[#858585]"
                : "border-[#C5A46D] bg-[#171717] text-[#C5A46D]"
            }
          >
            {project.isDemo ? "Demonstrativo" : "IA Real"}
          </Badge>
          <Badge className={statusMeta.className}>{statusMeta.label}</Badge>
          <span className="text-[11px] text-[#858585]">
            {formatDatePT(project.updatedAt)}
          </span>
        </div>
      </div>

      <PageHeader
        eyebrow={`${project.hotelName} · ${concept.name}`}
        title={project.name}
        description={project.summary}
        actions={
          <>
            <Button type="button" variant="secondary" size="sm" onClick={handleNewVariation}>
              <Shuffle className="h-3.5 w-3.5" />
              Alternativa
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setPitchOpen(true)}>
              <PlayCircle className="h-3.5 w-3.5 text-[#C5A46D]" />
              Pitch Mode
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={handleDownload}>
              <Download className="h-3.5 w-3.5" />
              Descarregar
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={handleSave}>
              <Save className="h-3.5 w-3.5" />
              Guardar
            </Button>
            <Button
              type="button"
              variant="champagne"
              size="sm"
              onClick={() => setExportOpen(true)}
            >
              <Presentation className="h-3.5 w-3.5" />
              Exportar PDF
            </Button>
          </>
        }
      />

      {/* STUDIO PRO Workspace: Canvas (left) + Furniture & Elements Studio (right) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_340px]">
        <Card className="p-5">
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Undo / Redo + View mode */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-sm border border-[#D8CBB8] bg-[#F6F3ED] p-0.5">
                <button
                  type="button"
                  disabled={historyIndex <= 0}
                  onClick={() => applyHistoryImage(historyIndex - 1)}
                  className="rounded-sm p-1.5 text-[#171717] transition-colors hover:bg-white disabled:opacity-35 cursor-pointer"
                  title="Desfazer alteração visual"
                  aria-label="Desfazer"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={historyIndex >= history.length - 1}
                  onClick={() => applyHistoryImage(historyIndex + 1)}
                  className="rounded-sm p-1.5 text-[#171717] transition-colors hover:bg-white disabled:opacity-35 cursor-pointer"
                  title="Refazer alteração visual"
                  aria-label="Refazer"
                >
                  <Redo2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="inline-flex rounded-sm border border-[#D8CBB8] bg-[#F6F3ED] p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode("slider");
                    setToolMode("compare");
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer",
                    viewMode === "slider"
                      ? "bg-[#171717] text-[#F6F3ED]"
                      : "text-[#858585] hover:text-[#171717]"
                  )}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Slider
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("split")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer",
                    viewMode === "split"
                      ? "bg-[#171717] text-[#F6F3ED]"
                      : "text-[#858585] hover:text-[#171717]"
                  )}
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  Antes/Depois
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("compare")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer",
                    viewMode === "compare"
                      ? "bg-[#171717] text-[#C5A46D]"
                      : "text-[#858585] hover:text-[#171717]"
                  )}
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  2 Conceitos
                </button>
              </div>
            </div>

            {/* Lighting Designer presets */}
            <div className="inline-flex flex-wrap rounded-sm border border-[#D8CBB8] bg-[#F6F3ED] p-0.5">
              {(Object.keys(MOOD_PRESETS) as LightingMood[]).map((key) => {
                const preset = MOOD_PRESETS[key];
                const Icon = preset.icon;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMood(key)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer",
                      mood === key
                        ? "bg-white text-[#171717] shadow-sm"
                        : "text-[#858585] hover:text-[#171717]"
                    )}
                    title={`Lighting Designer: ${preset.label}`}
                  >
                    <Icon className="h-3.5 w-3.5 text-[#C5A46D]" />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {viewMode === "slider" ? (
            <BeforeAfterSlider
              beforeImage={project.originalImage}
              afterImage={project.proposedImage}
              afterFilter={moodFilter}
              afterLabel={`Depois · ${concept.name}`}
              toolMode={toolMode}
              focusRegion={focusRegion}
              onFocusRegionChange={setFocusRegion}
              onExpand={() => setExpandedOpen(true)}
            />
          ) : viewMode === "compare" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#D8CBB8]/70 bg-[#F6F3ED]/60 px-4 py-2.5 text-xs">
                <span className="font-medium text-[#171717]">
                  Conceito A: <strong className="text-[#8A6D3B]">{concept.name}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[#858585]">vs. Conceito B:</span>
                  <select
                    aria-label="Selecionar segundo conceito para comparação"
                    value={compareBConceptId}
                    onChange={(e) => setCompareBConceptId(e.target.value)}
                    className="rounded-sm border border-[#D8CBB8] bg-white px-2.5 py-1 text-xs text-[#171717] focus:border-[#C5A46D] focus:outline-none"
                  >
                    {DESIGN_CONCEPTS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {(() => {
                const conceptB = getConceptById(compareBConceptId);
                return (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="overflow-hidden rounded-sm border border-[#C5A46D]">
                      <img
                        src={project.proposedImage}
                        alt={concept.name}
                        style={{ filter: moodFilter }}
                        className="aspect-[16/10] w-full object-cover"
                      />
                      <div className="flex items-center justify-between bg-[#171717] px-3.5 py-2">
                        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#C5A46D]">
                          A · {concept.name}
                        </p>
                        <span className="text-[10px] text-[#D8CBB8]/75">Ativo</span>
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-sm border border-[#D8CBB8]">
                      <img
                        src={conceptB.image}
                        alt={conceptB.name}
                        style={{ filter: moodFilter }}
                        className="aspect-[16/10] w-full object-cover"
                      />
                      <div className="flex items-center justify-between bg-white px-3.5 py-2">
                        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]">
                          B · {conceptB.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            const updated: Project = {
                              ...project,
                              conceptId: conceptB.id,
                              proposedImage: conceptB.image,
                              updatedAt: new Date().toISOString(),
                            };
                            pushImageHistory(conceptB.image);
                            updateProject(updated);
                            setProject(updated);
                            toast(`Conceito aplicado: ${conceptB.name}.`);
                          }}
                          className="rounded-sm bg-[#171717] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#171717] cursor-pointer"
                        >
                          Aplicar B
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="overflow-hidden rounded-sm border border-[#D8CBB8]">
                <img
                  src={project.originalImage}
                  alt="Fotografia original"
                  className="aspect-[16/10] w-full object-cover"
                />
                <p className="bg-[#F6F3ED] px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#858585]">
                  Antes · Fotografia Original
                </p>
              </div>
              <div className="overflow-hidden rounded-sm border border-[#C5A46D]">
                <img
                  src={project.proposedImage}
                  alt={`Proposta ${concept.name}`}
                  style={{ filter: moodFilter }}
                  className="aspect-[16/10] w-full object-cover transition-[filter] duration-500"
                />
                <p className="bg-[#171717] px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#C5A46D]">
                  Depois · {concept.name} ({MOOD_PRESETS[mood].label})
                </p>
              </div>
            </div>
          )}

          {/* Variation strip */}
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#D8CBB8]/60 pt-4">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#858585]">
              Ângulos · {concept.name}:
            </span>
            {concept.images.map((imgUrl, idx) => {
              const active = project.proposedImage === imgUrl;
              return (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => handleSelectImage(imgUrl, `Variação ${idx + 1}`)}
                  className={cn(
                    "flex items-center gap-2 rounded-sm border p-1 pr-3 text-xs transition-all cursor-pointer",
                    active
                      ? "border-[#C5A46D] bg-[#C5A46D]/10 font-medium text-[#171717]"
                      : "border-[#D8CBB8] bg-white text-[#858585] hover:border-[#C5A46D]/70"
                  )}
                >
                  <img
                    src={imgUrl}
                    alt={`Variação ${idx + 1}`}
                    className="h-9 w-14 rounded-sm object-cover"
                  />
                  Variação {idx + 1}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Right-hand Furniture & Elements Studio Panel */}
        <ElementStudioPanel
          toolMode={toolMode}
          onToolModeChange={(mode) => {
            setViewMode("slider");
            setToolMode(mode);
          }}
          focusRegion={focusRegion}
          onClearRegion={() => setFocusRegion(null)}
          isGenerating={isApplyingAi}
          onApplyEdit={handleRefinement}
        />
      </div>

      {/* Bottom 2-column studio details */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr]">
        <RefinementPanel
          refinements={project.refinements}
          onSubmitInstruction={(instr) => handleRefinement(instr)}
        />

        <Card className="p-6">
          <div className="border-b border-[#D8CBB8]/60 pb-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C5A46D]">
              Ficha Técnica
            </p>
            <h2 className="mt-1 font-serif text-2xl font-medium text-[#171717]">
              {concept.name}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#858585]">
              {concept.description}
            </p>
            <div className="mt-3 flex items-center gap-2">
              {concept.palette.map((hex) => (
                <span
                  key={hex}
                  className="h-5 w-5 rounded-full border border-[#D8CBB8]"
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
            </div>
          </div>

          <dl className="mt-4 space-y-2.5 text-xs">
            {[
              ["Cama", project.customization.bedType],
              ["Cabeceira", project.customization.headboard],
              ["Paleta de cores", project.customization.colorPalette],
              ["Pavimento", project.customization.flooring],
              ["Paredes", project.customization.walls],
              ["Cortinas", project.customization.curtains],
              ["Iluminação", project.customization.lighting],
              ["Mobiliário", project.customization.furniture],
              ["Decoração", project.customization.decor],
            ].map(([label, val]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-[#D8CBB8]/45 pb-2 last:border-b-0"
              >
                <dt className="shrink-0 text-[#858585]">{label}</dt>
                <dd className="text-right text-[#171717]">{val}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      {/* Deterministic No-AI Budget Estimator + Maintenance & Safety Plan */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <BudgetEstimator roomType={project.roomType} />
        <MaintenanceChecklist roomType={project.roomType} />
      </div>

      {/* Fullscreen lightbox */}
      {expandedOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/95 p-5 backdrop-blur-sm"
          onClick={() => setExpandedOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Visualização em grande formato"
        >
          <button
            type="button"
            onClick={() => setExpandedOpen(false)}
            className="absolute right-6 top-6 rounded-sm border border-white/20 bg-black/40 p-2 text-white hover:border-[#C5A46D] hover:text-[#C5A46D] cursor-pointer"
            aria-label="Fechar grande formato"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            className="w-full max-w-6xl"
            onClick={(e) => e.stopPropagation()}
          >
            <BeforeAfterSlider
              beforeImage={project.originalImage}
              afterImage={project.proposedImage}
              afterFilter={moodFilter}
              afterLabel={`Depois · ${concept.name}`}
            />
          </div>
        </div>
      )}

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        project={project}
        concept={concept}
      />

      <PitchModeModal
        open={pitchOpen}
        onClose={() => setPitchOpen(false)}
        project={project}
        concept={concept}
      />
    </div>
  );
}
