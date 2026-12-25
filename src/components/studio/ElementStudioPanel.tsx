"use client";

import { useState } from "react";
import {
  BedDouble,
  LampFloor,
  Archive,
  Blinds,
  Layers,
  Tv,
  Sofa,
  Laptop,
  Bath,
  Frame,
  Sparkles,
  UtensilsCrossed,
  CookingPot,
  Baby,
  DoorOpen,
  Trees,
  Waves,
  ScanLine,
  MousePointer2,
  X,
  Loader2,
} from "lucide-react";
import {
  STUDIO_ELEMENT_CATEGORIES,
  QUICK_AI_REQUESTS,
  type StudioElementCategory,
} from "@/data/studio-elements";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

const CATEGORY_ICONS: Record<
  StudioElementCategory["icon"],
  React.ComponentType<{ className?: string }>
> = {
  bed: BedDouble,
  "lamp-floor": LampFloor,
  archive: Archive,
  blinds: Blinds,
  layers: Layers,
  tv: Tv,
  sofa: Sofa,
  laptop: Laptop,
  bath: Bath,
  frame: Frame,
  sparkles: Sparkles,
  utensils: UtensilsCrossed,
  "cooking-pot": CookingPot,
  baby: Baby,
  "door-open": DoorOpen,
  trees: Trees,
  waves: Waves,
};

export interface FocusRegion {
  x: number; // percentage 0..100
  y: number;
  w: number;
  h: number;
}

interface ElementStudioPanelProps {
  toolMode: "compare" | "select";
  onToolModeChange: (mode: "compare" | "select") => void;
  focusRegion: FocusRegion | null;
  onClearRegion: () => void;
  isGenerating: boolean;
  onApplyEdit: (instruction: string, categoryLabel?: string) => Promise<void>;
}

export function ElementStudioPanel({
  toolMode,
  onToolModeChange,
  focusRegion,
  onClearRegion,
  isGenerating,
  onApplyEdit,
}: ElementStudioPanelProps) {
  const [selectedId, setSelectedId] = useState<string>("sofas");
  const [instruction, setInstruction] = useState("");

  const activeCategory = STUDIO_ELEMENT_CATEGORIES.find(
    (c) => c.id === selectedId
  );

  const handleCategoryClick = (cat: StudioElementCategory) => {
    setSelectedId(cat.id);
    if (!instruction.trim()) {
      setInstruction(cat.promptHint);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = instruction.trim();
    if (!trimmed || isGenerating) return;
    await onApplyEdit(trimmed, activeCategory?.label);
    setInstruction("");
  };

  return (
    <aside className="flex flex-col rounded-sm border border-[#D8CBB8]/80 bg-[#171717] text-[#F6F3ED] shadow-sm">
      {/* Header */}
      <div className="border-b border-white/10 px-5 py-4">
        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C5A46D]">
          Furniture & Elements Studio
        </p>
        <h2 className="mt-1 font-serif text-xl font-medium text-[#F6F3ED]">
          Editar espaço com IA
        </h2>
      </div>

      <div className="space-y-5 p-5">
        {/* 1. Selection tool */}
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#858585]">
            1. Ferramenta de canvas
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onToolModeChange("compare")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-sm border px-3 py-2 text-xs font-medium transition-colors cursor-pointer",
                toolMode === "compare"
                  ? "border-[#C5A46D] bg-[#C5A46D]/15 text-[#C5A46D]"
                  : "border-white/15 bg-white/[0.03] text-[#D8CBB8]/80 hover:border-white/30"
              )}
            >
              <MousePointer2 className="h-3.5 w-3.5" />
              Slider
            </button>
            <button
              type="button"
              onClick={() => onToolModeChange("select")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-sm border px-3 py-2 text-xs font-medium transition-colors cursor-pointer",
                toolMode === "select"
                  ? "border-[#C5A46D] bg-[#C5A46D]/15 text-[#C5A46D]"
                  : "border-white/15 bg-white/[0.03] text-[#D8CBB8]/80 hover:border-white/30"
              )}
            >
              <ScanLine className="h-3.5 w-3.5" />
              Região
            </button>
          </div>

          {focusRegion && (
            <div className="mt-2.5 flex items-center justify-between rounded-sm border border-[#C5A46D]/40 bg-[#C5A46D]/10 px-3 py-1.5 text-[11px] text-[#C5A46D]">
              <span>
                Área selecionada ({Math.round(focusRegion.w)}% × {Math.round(focusRegion.h)}%)
              </span>
              <button
                type="button"
                onClick={onClearRegion}
                className="hover:text-white cursor-pointer"
                aria-label="Limpar região"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* 2. 11 Hospitality element categories */}
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#858585]">
            2. Categoria do espaço / elemento (17)
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {STUDIO_ELEMENT_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.icon];
              const active = selectedId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat)}
                  title={cat.label}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1.5 rounded-sm border px-1.5 py-2.5 text-center transition-colors cursor-pointer",
                    active
                      ? "border-[#C5A46D] bg-[#C5A46D]/15 text-[#F6F3ED]"
                      : "border-white/10 bg-white/[0.03] text-[#D8CBB8]/75 hover:border-white/25 hover:text-white"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      active ? "text-[#C5A46D]" : "text-[#858585]"
                    )}
                  />
                  <span className="line-clamp-1 text-[10px] font-medium">
                    {cat.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
          {activeCategory && (
            <p className="mt-2 text-[11px] text-[#858585]">
              Ativo: <span className="text-[#D8CBB8]">{activeCategory.label}</span>
            </p>
          )}
        </div>

        {/* 3. Quick AI requests */}
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#858585]">
            3. Pedidos rápidos
          </p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_AI_REQUESTS.map((req) => (
              <button
                key={req}
                type="button"
                onClick={() => setInstruction(req)}
                className="rounded-sm border border-white/15 bg-white/[0.04] px-2.5 py-1 text-left text-[10px] leading-snug text-[#D8CBB8]/85 transition-colors hover:border-[#C5A46D] hover:text-[#C5A46D] cursor-pointer"
              >
                {req}
              </button>
            ))}
          </div>
        </div>

        {/* 4. Prompt & Generate */}
        <form onSubmit={handleSubmit} className="space-y-3 border-t border-white/10 pt-4">
          <label
            htmlFor="studio-edit-prompt"
            className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#858585]"
          >
            4. Instrução de alteração
          </label>
          <textarea
            id="studio-edit-prompt"
            rows={3}
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="Ex.: Alterar o chão para mármore branco e adicionar um lustre de cristal..."
            className="w-full rounded-sm border border-white/15 bg-white/[0.05] px-3 py-2 text-xs leading-relaxed text-[#F6F3ED] placeholder:text-[#858585] focus:border-[#C5A46D] focus:outline-none"
          />

          <Button
            type="submit"
            variant="champagne"
            size="md"
            disabled={!instruction.trim() || isGenerating}
            className="w-full py-3 text-xs font-semibold uppercase tracking-[0.14em]"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                A aplicar com IA...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Aplicar com IA
              </>
            )}
          </Button>
          <p className="text-[10px] leading-relaxed text-[#858585]">
            Quando o Gemini está ativo, a imagem é re-renderizada com foco na instrução e na região selecionada.
          </p>
        </form>
      </div>
    </aside>
  );
}
