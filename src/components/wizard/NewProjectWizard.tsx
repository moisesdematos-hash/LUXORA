"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ConceptId, CustomizationConfig, Project } from "@/lib/types";
import { DESIGN_CONCEPTS, getConceptById } from "@/data/concepts";
import { getBestSpaceImage } from "@/data/space-images";
import { CUSTOMIZATION_OPTIONS, ROOM_TYPES, SIMULATION_STEPS } from "@/data/customization";
import { DEFAULT_PROFILE } from "@/data/demo-projects";
import { addProject, createProjectId } from "@/lib/storage";
import { uploadImageIfDataUrl } from "@/lib/supabase-storage";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { WizardStepper } from "./WizardStepper";
import { StepConfig, type ProjectConfigForm } from "./StepConfig";
import { StepUpload } from "./StepUpload";
import { StepConcept } from "./StepConcept";
import { StepCustomization } from "./StepCustomization";
import { StepGenerate } from "./StepGenerate";
import { ProcessingOverlay } from "./ProcessingOverlay";

const INITIAL_CONFIG: ProjectConfigForm = {
  projectName: "",
  hotelName: DEFAULT_PROFILE.hotelName,
  establishmentType: "Hotel",
  category: "5 estrelas",
  roomType: "Quarto standard",
  desiredStyle: "Luxo contemporâneo",
};

const INITIAL_CUSTOMIZATION: CustomizationConfig = {
  bedType: CUSTOMIZATION_OPTIONS.bedType[0],
  headboard: CUSTOMIZATION_OPTIONS.headboard[0],
  colorPalette: CUSTOMIZATION_OPTIONS.colorPalette[0],
  flooring: CUSTOMIZATION_OPTIONS.flooring[0],
  walls: CUSTOMIZATION_OPTIONS.walls[0],
  curtains: CUSTOMIZATION_OPTIONS.curtains[0],
  lighting: CUSTOMIZATION_OPTIONS.lighting[0],
  furniture: CUSTOMIZATION_OPTIONS.furniture[0],
  decor: CUSTOMIZATION_OPTIONS.decor[0],
  additionalNotes: "",
};

export function NewProjectWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [step, setStep] = useState(1);
  const [maxReachedStep, setMaxReachedStep] = useState(1);
  const [config, setConfig] = useState<ProjectConfigForm>(INITIAL_CONFIG);
  const [configErrors, setConfigErrors] = useState<
    Partial<Record<keyof ProjectConfigForm, string>>
  >({});
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | undefined>();
  const [conceptId, setConceptId] = useState<ConceptId>("champagne-elegance");
  const [customization, setCustomization] = useState<CustomizationConfig>(
    INITIAL_CUSTOMIZATION
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [simulationStep, setSimulationStep] = useState(0);

  // Pre-select concept and/or hotel name if linked from Dashboard, Styles, or Hotels page
  useEffect(() => {
    const param = searchParams.get("conceito");
    if (param && DESIGN_CONCEPTS.some((c) => c.id === param)) {
      setConceptId(param as ConceptId);
    }
    const hotelParam = searchParams.get("hotel");
    if (hotelParam?.trim()) {
      setConfig((prev) => ({ ...prev, hotelName: hotelParam.trim() }));
    }
  }, [searchParams]);

  const validateCurrentStep = (): boolean => {
    if (step === 1) {
      const nextErrors: Partial<Record<keyof ProjectConfigForm, string>> = {};
      if (!config.projectName.trim()) {
        nextErrors.projectName = "Indique um nome para identificar o projeto.";
      }
      if (!config.hotelName.trim()) {
        nextErrors.hotelName = "Indique o nome do hotel ou unidade.";
      }
      setConfigErrors(nextErrors);
      return Object.keys(nextErrors).length === 0;
    }

    if (step === 2) {
      if (!imageDataUrl) {
        setUploadError(
          "Carregue uma fotografia do quarto ou utilize a foto de exemplo para continuar."
        );
        return false;
      }
      setUploadError(undefined);
    }

    return true;
  };

  const goNext = () => {
    if (!validateCurrentStep()) return;
    const next = Math.min(5, step + 1);
    setStep(next);
    setMaxReachedStep((prev) => Math.max(prev, next));
  };

  const goBack = () => {
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleGenerate = async () => {
    if (!imageDataUrl) return;
    setIsGenerating(true);
    setSimulationStep(0);

    const concept = getConceptById(conceptId);
    let stepIndex = 0;
    const timer = window.setInterval(() => {
      stepIndex = Math.min(SIMULATION_STEPS.length - 1, stepIndex + 1);
      setSimulationStep(stepIndex);
    }, 650);

    let proposedImage = getBestSpaceImage(config.roomType, concept.id);
    let isDemo = true;
    let providerLabel = "DEMO";
    let failReason: string | undefined;

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conceptId: concept.id,
          roomType: config.roomType,
          category: config.category,
          establishmentType: config.establishmentType,
          desiredStyle: config.desiredStyle,
          originalImage: imageDataUrl,
          customization,
        }),
      });

      if (response.ok) {
        const result = (await response.json()) as {
          imageUrl?: string;
          mode?: "live" | "demo";
          providerUsed?: string;
          attempts?: Array<{ provider: string; ok: boolean; reason?: string }>;
        };
        if (result.imageUrl) proposedImage = result.imageUrl;
        isDemo = result.mode !== "live";
        providerLabel = (result.providerUsed ?? "demo").toUpperCase();
        if (isDemo && result.attempts?.length) {
          const failedLive = result.attempts.find(
            (a) => !a.ok && a.reason && a.reason !== "Chave não configurada"
          );
          failReason = failedLive?.reason;
        }
      }
    } catch {
      failReason = "Falha de rede ao contactar /api/generate";
    }

    // Ensure a smooth visual progression through the 5 studio stages
    await new Promise((resolve) =>
      window.setTimeout(resolve, Math.max(400, (SIMULATION_STEPS.length - 1 - stepIndex) * 500 + 450))
    );
    window.clearInterval(timer);
    setSimulationStep(SIMULATION_STEPS.length - 1);

    const [storedOriginal, storedProposed] = await Promise.all([
      uploadImageIfDataUrl(imageDataUrl, "originals"),
      uploadImageIfDataUrl(proposedImage, "generated"),
    ]);

    const now = new Date().toISOString();
    const newProject: Project = {
      id: createProjectId(),
      name: config.projectName.trim(),
      hotelName: config.hotelName.trim(),
      establishmentType: config.establishmentType,
      category: config.category,
      roomType: config.roomType,
      desiredStyle: config.desiredStyle,
      conceptId: concept.id,
      status: "concluido",
      createdAt: now,
      updatedAt: now,
      originalImage: storedOriginal,
      proposedImage: storedProposed,
      summary: isDemo
        ? `Proposta demonstrativa no conceito ${concept.name} para ${config.roomType.toLowerCase()}, com foco em ${customization.lighting.toLowerCase()} e ${customization.headboard.toLowerCase()}.`
        : `Proposta gerada por IA no conceito ${concept.name} para ${config.roomType.toLowerCase()}, preservando a arquitetura original do quarto.`,
      customization,
      refinements: [],
      variationIndex: 0,
      isDemo,
    };

    addProject(newProject);
    if (!isDemo) {
      toast(`Proposta gerada por IA Real via ${providerLabel}.`);
    } else if (failReason) {
      toast(`Fallback Demo usado (${failReason}).`, "info");
    } else {
      toast("Proposta criada em modo demonstrativo.", "info");
    }
    router.push(`/projetos/${newProject.id}`);
  };

  const selectedConcept = getConceptById(conceptId);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Estúdio de Criação"
        title="Novo Projeto"
        description="Configure o espaço, carregue a fotografia atual do quarto e selecione a direção estética desejada."
      />

      <WizardStepper
        currentStep={step}
        maxReachedStep={maxReachedStep}
        onStepClick={(target) => setStep(target)}
      />

      <div>
        {step === 1 && (
          <StepConfig
            value={config}
            onChange={(next) => {
              setConfig(next);
              if (configErrors.projectName || configErrors.hotelName) {
                setConfigErrors({});
              }
            }}
            errors={configErrors}
          />
        )}

        {step === 2 && (
          <StepUpload
            imageDataUrl={imageDataUrl}
            imageName={imageName}
            onImageChange={(url, name) => {
              setImageDataUrl(url);
              setImageName(name);
              if (url) setUploadError(undefined);
            }}
            onRoomDetected={(detected) => {
              const lower = detected.toLowerCase();
              const matched = ROOM_TYPES.find((rt) => {
                const rtLower = rt.toLowerCase();
                return (
                  rtLower === lower ||
                  rtLower.includes(lower) ||
                  lower.includes(rtLower.split(" ")[0])
                );
              });
              if (matched) {
                setConfig((prev) => ({ ...prev, roomType: matched }));
                toast(`Espaço detetado automaticamente: ${matched}.`);
              } else {
                toast(`Espaço analisado: ${detected}.`, "info");
              }
            }}
            error={uploadError}
          />
        )}

        {step === 3 && (
          <StepConcept
            selectedConceptId={conceptId}
            onSelect={(id) => setConceptId(id)}
          />
        )}

        {step === 4 && (
          <StepCustomization
            value={customization}
            onChange={setCustomization}
          />
        )}

        {step === 5 && imageDataUrl && (
          <StepGenerate
            config={config}
            imageDataUrl={imageDataUrl}
            conceptId={conceptId}
            customization={customization}
            onGenerate={handleGenerate}
          />
        )}
      </div>

      {/* Bottom navigation bar */}
      <div className="flex items-center justify-between gap-4 border-t border-[#D8CBB8]/70 pt-6">
        <Button
          type="button"
          variant="secondary"
          onClick={goBack}
          disabled={step === 1}
        >
          <ArrowLeft className="h-4 w-4" />
          Etapa anterior
        </Button>

        <p className="hidden text-xs uppercase tracking-[0.14em] text-[#858585] sm:block">
          Passo {step} de 5
        </p>

        {step < 5 ? (
          <Button type="button" variant="primary" onClick={goNext}>
            Continuar
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <span className="text-xs text-[#858585]">
            Pronto para simular geração
          </span>
        )}
      </div>

      <ProcessingOverlay
        active={isGenerating}
        currentStepIndex={simulationStep}
        conceptName={selectedConcept.name}
      />
    </div>
  );
}
