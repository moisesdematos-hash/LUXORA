"use client";

import { useEffect, useRef, useState } from "react";
import {
  Upload,
  Box,
  Footprints,
  Map,
  Sun,
  Sunset,
  Moon,
  Loader2,
  Palette,
  Compass,
  Play,
  Pause,
  Save,
} from "lucide-react";
import type { ConceptId } from "@/lib/types";
import { DESIGN_CONCEPTS } from "@/data/concepts";
import {
  FLOORPLAN_PRESETS,
  type FloorplanModel,
} from "@/data/floorplans";
import {
  fetchFloorplansFromCloud,
  loadLocalFloorplans,
  saveFloorplanEverywhere,
  type SavedFloorplan,
} from "@/lib/supabase-floorplans";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import {
  House3DViewer,
  type CameraMode,
  type SceneMood,
} from "./House3DViewer";

export function FloorplanStudio() {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);

  const [model, setModel] = useState<FloorplanModel>(FLOORPLAN_PRESETS[1]);
  const [conceptId, setConceptId] = useState<ConceptId>("champagne-elegance");
  const [cameraMode, setCameraMode] = useState<CameraMode>("maquete");
  const [mood, setMood] = useState<SceneMood>("day");
  const [activeRoomId, setActiveRoomId] = useState<string>(
    FLOORPLAN_PRESETS[1].rooms[0].id
  );
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [building, setBuilding] = useState(false);
  const [autoTour, setAutoTour] = useState(false);
  const [savedPlans, setSavedPlans] = useState<SavedFloorplan[]>([]);

  useEffect(() => {
    setSavedPlans(loadLocalFloorplans());
    void fetchFloorplansFromCloud().then((list) => setSavedPlans(list));
  }, []);

  const handleSaveFloorplan = async () => {
    const res = await saveFloorplanEverywhere(model, conceptId);
    setSavedPlans(res.saved);
    toast(
      res.syncedCloud
        ? `Planta "${model.name}" guardada localmente e no Supabase!`
        : `Planta "${model.name}" guardada localmente (execute supabase/floorplans.sql para cloud).`,
      res.syncedCloud ? "success" : "info"
    );
  };

  const handleUploadFloorplan = async (file: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast("Formato inválido. Utilize JPG, PNG ou WebP.", "info");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== "string") return;
      const dataUrl = reader.result;
      setUploadedPreview(dataUrl);
      setBuilding(true);

      try {
        const res = await fetch("/api/floorplan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image: dataUrl,
            name: file.name.replace(/\.[^.]+$/, ""),
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as {
            model: FloorplanModel;
            mode: "live" | "demo";
          };
          setModel(data.model);
          setActiveRoomId(data.model.rooms[0]?.id ?? "");
          setCameraMode("maquete");
          toast(
            data.mode === "live"
              ? `Planta reconstruída em 3D via Gemini Vision (${data.model.rooms.length} divisões)!`
              : "Modelo 3D demonstrativo criado a partir da planta enviada."
          );
        }
      } catch {
        toast("Erro ao processar a planta. Mantido o modelo atual.", "info");
      } finally {
        setBuilding(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const selectPreset = (preset: FloorplanModel) => {
    setModel(preset);
    setActiveRoomId(preset.rooms[0]?.id ?? "");
    setUploadedPreview(null);
    toast(`Planta carregada: ${preset.name}.`, "info");
  };

  const enterRoom = (roomId: string) => {
    setActiveRoomId(roomId);
    setCameraMode("walkthrough");
  };

  return (
    <div className="animate-luxora-in space-y-7">
      <PageHeader
        eyebrow="Arquitetura 3D Interativa · Passeio Virtual"
        title="Planta para Casa 3D"
        description="Envie a planta de uma casa ou suíte, gere o modelo 3D decorado com o conceito LUXORA escolhido e passeie virtualmente por cada divisão."
        actions={
          <>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadFloorplan(file);
                e.target.value = "";
              }}
            />
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleSaveFloorplan}
            >
              <Save className="h-4 w-4" />
              Guardar Planta 3D
            </Button>
            <Button
              type="button"
              variant="champagne"
              size="md"
              disabled={building}
              onClick={() => inputRef.current?.click()}
            >
              {building ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  A construir 3D...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Enviar Planta (JPG/PNG)
                </>
              )}
            </Button>
          </>
        }
      />

      {/* Top controls bar */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]">
        {/* Camera & Walkthrough controls */}
        <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "maquete", label: "Maquete 3D", icon: Box },
                { id: "walkthrough", label: "Passeio Virtual", icon: Footprints },
                { id: "top", label: "Planta 2D", icon: Map },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCameraMode(item.id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-sm border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                    cameraMode === item.id
                      ? "border-[#171717] bg-[#171717] text-[#C5A46D]"
                      : "border-[#D8CBB8] bg-white text-[#858585] hover:border-[#C5A46D] hover:text-[#171717]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setAutoTour((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-medium transition-colors cursor-pointer",
                autoTour
                  ? "border-[#C5A46D] bg-[#C5A46D]/15 text-[#8A6D3B]"
                  : "border-[#D8CBB8] bg-white text-[#858585] hover:border-[#C5A46D] hover:text-[#171717]"
              )}
              title="Ativar movimento cinematográfico 4D"
            >
              {autoTour ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              Tour 4D
            </button>
          </div>

          <div className="inline-flex rounded-sm border border-[#D8CBB8] bg-[#F6F3ED] p-0.5">
            {(
              [
                { id: "day", label: "Dia", icon: Sun },
                { id: "golden", label: "Entardecer", icon: Sunset },
                { id: "evening", label: "Noite", icon: Moon },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMood(m.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer",
                    mood === m.id
                      ? "bg-white text-[#171717] shadow-sm"
                      : "text-[#858585] hover:text-[#171717]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 text-[#C5A46D]" />
                  {m.label}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Concept selector */}
        <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#171717]">
            <Palette className="h-4 w-4 text-[#C5A46D]" />
            Estilo 3D:
          </div>
          <select
            aria-label="Selecionar conceito decorativo 3D"
            value={conceptId}
            onChange={(e) => setConceptId(e.target.value as ConceptId)}
            className="flex-1 rounded-sm border border-[#D8CBB8] bg-white px-3 py-2 text-xs text-[#171717] focus:border-[#C5A46D] focus:outline-none"
          >
            {DESIGN_CONCEPTS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {c.subtitle}
              </option>
            ))}
          </select>
        </Card>
      </div>

      {/* Main 3D canvas + Sidebar room navigator */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          <House3DViewer
            model={model}
            conceptId={conceptId}
            cameraMode={cameraMode}
            mood={mood}
            activeRoomId={activeRoomId}
            autoTour={autoTour}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#858585]">
            <span className="inline-flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 text-[#C5A46D]" />
              {cameraMode === "walkthrough"
                ? "Passeio ativo: arraste para olhar 360° e use as teclas W A S D ou setas para caminhar."
                : "Arraste para rodar a maquete e use a roda do rato para aproximar."}
            </span>
            <span>
              {model.name} · ~{model.areaSqm} m² · {model.rooms.length} divisões
            </span>
          </div>
        </div>

        {/* Right panel: Room teleport + Presets + Uploaded plan */}
        <div className="space-y-5">
          <Card className="p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
              Navegar por Divisão
            </p>
            <p className="mt-1 text-xs text-[#858585]">
              Clique numa divisão para entrar em modo <strong>Passeio Virtual</strong>:
            </p>
            <div className="mt-3 space-y-1.5">
              {model.rooms.map((room) => (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => enterRoom(room.id)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-sm border px-3 py-2 text-left text-xs transition-colors cursor-pointer",
                    activeRoomId === room.id && cameraMode === "walkthrough"
                      ? "border-[#C5A46D] bg-[#171717] text-[#F6F3ED]"
                      : "border-[#D8CBB8]/80 bg-[#F6F3ED]/60 text-[#171717] hover:border-[#C5A46D]"
                  )}
                >
                  <span className="font-medium">{room.name}</span>
                  <span className="text-[10px] opacity-75">
                    {room.width.toFixed(1)}×{room.depth.toFixed(1)}m
                  </span>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
              Plantas de Exemplo
            </p>
            <div className="mt-3 space-y-2">
              {FLOORPLAN_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset)}
                  className={cn(
                    "w-full rounded-sm border p-3 text-left transition-colors cursor-pointer",
                    model.id === preset.id
                      ? "border-[#C5A46D] bg-[#C5A46D]/10"
                      : "border-[#D8CBB8]/70 bg-white hover:border-[#C5A46D]/70"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#171717]">
                      {preset.name}
                    </span>
                    <span className="text-[10px] text-[#858585]">
                      {preset.areaSqm} m²
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#858585]">
                    {preset.description}
                  </p>
                </button>
              ))}
            </div>
          </Card>

          {savedPlans.length > 0 && (
            <Card className="p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                Plantas Guardadas ({savedPlans.length})
              </p>
              <div className="mt-3 space-y-2">
                {savedPlans.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => {
                      setModel(plan);
                      setConceptId(plan.conceptId);
                      setActiveRoomId(plan.rooms[0]?.id ?? "");
                      toast(`Planta restaurada: ${plan.name}.`, "info");
                    }}
                    className={cn(
                      "w-full rounded-sm border p-3 text-left transition-colors cursor-pointer",
                      model.id === plan.id
                        ? "border-[#C5A46D] bg-[#C5A46D]/10"
                        : "border-[#D8CBB8]/70 bg-white hover:border-[#C5A46D]/70"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-[#171717]">
                        {plan.name}
                      </span>
                      <span className="shrink-0 text-[10px] text-[#858585]">
                        {plan.areaSqm} m²
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </Card>
          )}

          {uploadedPreview && (
            <Card className="overflow-hidden">
              <img
                src={uploadedPreview}
                alt="Planta enviada"
                className="aspect-[4/3] w-full object-contain bg-white p-2"
              />
              <p className="border-t border-[#D8CBB8]/60 bg-[#F6F3ED] px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[#858585]">
                Planta original enviada
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
