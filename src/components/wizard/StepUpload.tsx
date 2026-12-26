"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Upload, Trash2, RefreshCw, ImageIcon, CheckCircle2, Info, ScanSearch, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPTED_LABEL = "JPG, PNG ou WebP";
const MAX_SIZE_MB = 12;

interface StepUploadProps {
  imageDataUrl: string | null;
  imageName: string | null;
  onImageChange: (dataUrl: string | null, fileName: string | null) => void;
  onRoomDetected?: (roomType: string) => void;
  error?: string;
}

export function StepUpload({
  imageDataUrl,
  imageName,
  onImageChange,
  onRoomDetected,
  error,
}: StepUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{
    roomType: string;
    detectedElements: string[];
    lightingAssessment: string;
    summary: string;
    mode: "live" | "demo";
  } | null>(null);

  const lastScannedRef = useRef<string | null>(null);

  const handleRoomScan = useCallback(
    async (targetImage?: string) => {
      const img = targetImage ?? imageDataUrl;
      if (!img) return;
      setScanning(true);
      try {
        const res = await fetch("/api/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: img }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            roomType: string;
            detectedElements: string[];
            lightingAssessment: string;
            summary: string;
            mode: "live" | "demo";
          };
          setScanResult(data);
          if (data.roomType && onRoomDetected) {
            onRoomDetected(data.roomType);
          }
        }
      } finally {
        setScanning(false);
      }
    },
    [imageDataUrl, onRoomDetected]
  );

  // Automatically detect room type & elements whenever a new photo is loaded
  useEffect(() => {
    if (!imageDataUrl) {
      lastScannedRef.current = null;
      return;
    }
    if (lastScannedRef.current === imageDataUrl) return;
    lastScannedRef.current = imageDataUrl;
    void handleRoomScan(imageDataUrl);
  }, [imageDataUrl, handleRoomScan]);

  const processFile = (file: File) => {
    setUploadError(null);
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setUploadError("Formato não suportado. Utilize apenas ficheiros JPG, PNG ou WebP.");
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setUploadError(`A imagem excede o limite de ${MAX_SIZE_MB} MB para o protótipo.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onImageChange(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = "";
  };

  const useDemoRoom = () => {
    setUploadError(null);
    onImageChange("/images/room-before.jpg", "quarto-standard-demo.jpg");
  };

  return (
    <Card className="p-6 sm:p-8">
      <div className="border-b border-[#D8CBB8]/60 pb-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C5A46D]">
          Etapa 2 de 5
        </p>
        <h2 className="mt-1 font-serif text-2xl font-medium text-[#171717] sm:text-3xl">
          Carregamento da fotografia
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#858585]">
          Envie uma fotografia atual do quarto standard. A imagem original é preservada para comparação Antes e Depois e respeito pela estrutura arquitetónica.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        onChange={handleFileInput}
        className="hidden"
      />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div>
          {imageDataUrl ? (
            <div className="overflow-hidden rounded-sm border border-[#D8CBB8] bg-[#171717]">
              <div className="relative aspect-[16/10] w-full">
                <img
                  src={imageDataUrl}
                  alt="Pré-visualização do quarto carregado"
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-sm bg-[#171717]/80 px-3 py-1 text-[11px] text-[#F6F3ED] backdrop-blur-sm">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#C5A46D]" />
                  Fotografia pronta
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-[#171717]">
                    {imageName ?? "Fotografia do quarto"}
                  </p>
                  <p className="text-[11px] text-[#858585]">
                    Original preservado no projeto
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="champagne"
                    size="sm"
                    onClick={() => void handleRoomScan()}
                    disabled={scanning}
                  >
                    {scanning ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        A analisar...
                      </>
                    ) : (
                      <>
                        <ScanSearch className="h-3.5 w-3.5" />
                        AI Room Scanner
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setScanResult(null);
                      inputRef.current?.click();
                    }}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Substituir
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setScanResult(null);
                      onImageChange(null, null);
                    }}
                    className="text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remover
                  </Button>
                </div>
              </div>

              {scanResult && (
                <div className="border-t border-[#D8CBB8]/70 bg-[#F6F3ED] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A6D3B]">
                      AI Room Scanner · {scanResult.roomType}
                    </p>
                    <span className="rounded-sm bg-[#171717] px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.14em] text-[#C5A46D]">
                      {scanResult.mode === "live" ? "Gemini Vision" : "Análise Demo"}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#171717]">
                    {scanResult.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {scanResult.detectedElements.map((el) => (
                      <span
                        key={el}
                        className="rounded-sm border border-[#D8CBB8] bg-white px-2 py-0.5 text-[11px] text-[#5C5347]"
                      >
                        {el}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2.5 text-[11px] text-[#858585]">
                    <strong>Iluminação:</strong> {scanResult.lightingAssessment}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={cn(
                "flex min-h-[300px] flex-col items-center justify-center rounded-sm border-2 border-dashed p-8 text-center transition-colors",
                dragging
                  ? "border-[#C5A46D] bg-[#C5A46D]/10"
                  : "border-[#D8CBB8] bg-[#F6F3ED]/60 hover:border-[#C5A46D]/70"
              )}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-[#D8CBB8] bg-white text-[#C5A46D]">
                <Upload className="h-5 w-5" />
              </div>
              <p className="mt-4 font-serif text-xl font-medium text-[#171717]">
                Arraste e solte a fotografia aqui
              </p>
              <p className="mt-1.5 text-xs text-[#858585]">
                Formatos aceites: {ACCEPTED_LABEL} · Até {MAX_SIZE_MB} MB
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => inputRef.current?.click()}
                >
                  <ImageIcon className="h-4 w-4" />
                  Selecionar Fotografia
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={useDemoRoom}
                >
                  Usar Foto de Exemplo
                </Button>
              </div>
            </div>
          )}

          {(uploadError || error) && (
            <p className="mt-2.5 text-xs text-red-700">{uploadError ?? error}</p>
          )}
        </div>

        <div className="rounded-sm border border-[#D8CBB8]/70 bg-[#F6F3ED]/70 p-5">
          <div className="flex items-center gap-2 text-[#171717]">
            <Info className="h-4 w-4 text-[#C5A46D]" />
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em]">
              Orientações de fotografia
            </h3>
          </div>
          <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[#5C5347]">
            <li>• Fotografe o quarto em formato horizontal (16:9 ou 4:3) a partir do canto mais amplo.</li>
            <li>• Utilize boa iluminação natural, abrindo totalmente as cortinas antes do disparo.</li>
            <li>• Mantenha a câmara nivelada à altura do peito para preservar paredes, portas e perspetiva.</li>
            <li>• Evite objetos pessoais soltos sobre a cama e mesas-de-cabeceira.</li>
          </ul>
          <div className="mt-5 border-t border-[#D8CBB8]/70 pt-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#C5A46D]">
              Nota do protótipo
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#858585]">
              A imagem é carregada apenas no seu navegador para pré-visualização e comparação local. Nenhum ficheiro é enviado para servidores externos.
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
