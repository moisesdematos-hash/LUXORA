"use client";

import { useEffect, useState } from "react";
import { RotateCcw, ShieldCheck, AlertCircle, Cpu } from "lucide-react";
import { DEFAULT_PROFILE, DEMO_PROJECTS } from "@/data/demo-projects";
import { saveProjects } from "@/lib/storage";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

interface ProviderStatus {
  gemini: boolean;
  openai: boolean;
  openrouter: boolean;
  groq?: boolean;
  supabase?: boolean;
  activeMode: "live" | "demo";
  forcedProvider: string;
}

export default function DefinicoesPage() {
  const { toast } = useToast();
  const [status, setStatus] = useState<ProviderStatus | null>(null);

  useEffect(() => {
    fetch("/api/generate/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => data && setStatus(data))
      .catch(() => {});
  }, []);

  const handleResetDemo = () => {
    saveProjects(DEMO_PROJECTS);
    toast("Biblioteca local reposta com os 4 projetos de demonstração.");
  };

  const providers = [
    {
      label: "1. Primário · Google Gemini",
      envKey: "GEMINI_API_KEY",
      active: Boolean(status?.gemini),
    },
    {
      label: "2. Backup 1 · OpenAI",
      envKey: "OPENAI_API_KEY",
      active: Boolean(status?.openai),
    },
    {
      label: "3. Backup 2 · OpenRouter",
      envKey: "OPENROUTER_API_KEY",
      active: Boolean(status?.openrouter),
    },
    {
      label: "Refinador de Prompt · Groq (LLaMA 3.3)",
      envKey: "GROQ_API_KEY",
      active: Boolean(status?.groq),
    },
    {
      label: "Base de Dados · Supabase",
      envKey: "NEXT_PUBLIC_SUPABASE_URL",
      active: Boolean(status?.supabase),
    },
  ];

  return (
    <div className="animate-luxora-in space-y-8">
      <PageHeader
        eyebrow="Conta & Ambiente"
        title="Definições"
        description="Informação do perfil demonstrativo, estado do motor de geração em cascata e gestão dos dados locais."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center gap-4 border-b border-[#D8CBB8]/60 pb-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-sm border border-[#C5A46D]/60 bg-[#171717] font-serif text-xl font-semibold text-[#C5A46D]">
              {DEFAULT_PROFILE.initials}
            </div>
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#171717]">
                {DEFAULT_PROFILE.name}
              </h2>
              <p className="text-xs text-[#858585]">{DEFAULT_PROFILE.role}</p>
            </div>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-[#D8CBB8]/45 pb-2.5">
              <dt className="text-[#858585]">Hotel</dt>
              <dd className="font-medium text-[#171717]">{DEFAULT_PROFILE.hotelName}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#D8CBB8]/45 pb-2.5">
              <dt className="text-[#858585]">Plano de utilização</dt>
              <dd className="font-medium text-[#171717]">{DEFAULT_PROFILE.plan}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#858585]">Estado da conta</dt>
              <dd className="inline-flex items-center gap-1.5 font-medium text-[#8A6D3B]">
                <ShieldCheck className="h-4 w-4 text-[#C5A46D]" />
                {DEFAULT_PROFILE.status} (Local)
              </dd>
            </div>
          </dl>
        </Card>

        {/* AI Provider Cascade Status */}
        <Card className="p-6">
          <div className="flex items-start justify-between gap-4 border-b border-[#D8CBB8]/60 pb-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C5A46D]">
                Motor de Geração (/api/generate)
              </p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-[#171717]">
                Arquitetura em Cascata
              </h2>
            </div>
            <Cpu className="h-5 w-5 text-[#C5A46D]" />
          </div>

          <ul className="mt-4 space-y-2.5 text-xs">
            {providers.map((p) => (
              <li
                key={p.envKey}
                className="flex items-center justify-between gap-3 rounded-sm border border-[#D8CBB8]/60 bg-[#F6F3ED]/60 px-3.5 py-2.5"
              >
                <div>
                  <p className="font-medium text-[#171717]">{p.label}</p>
                  <p className="font-mono text-[10px] text-[#858585]">{p.envKey}</p>
                </div>
                <span
                  className={
                    p.active
                      ? "rounded-sm bg-[#C5A46D]/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8A6D3B]"
                      : "rounded-sm bg-white px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[#858585]"
                  }
                >
                  {p.active ? "Ativo" : "Aguardar chave"}
                </span>
              </li>
            ))}
            <li className="flex items-center justify-between gap-3 rounded-sm border border-[#171717] bg-[#171717] px-3.5 py-2.5 text-[#F6F3ED]">
              <div>
                <p className="font-medium">4. Fallback · Modo Demonstrativo</p>
                <p className="text-[10px] text-[#D8CBB8]/75">Garante funcionamento sem falhas</p>
              </div>
              <span className="rounded-sm bg-[#C5A46D]/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#C5A46D]">
                Pronto
              </span>
            </li>
          </ul>

          <div className="mt-4 rounded-sm border border-[#C5A46D]/40 bg-[#C5A46D]/10 p-3 text-[11px] leading-relaxed text-[#5C4E3C]">
            <p className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8A6D3B]" />
              Modo atual:{" "}
              <strong>
                {status?.activeMode === "live" ? "IA Real ativa" : "Demonstrativo (custo zero)"}
              </strong>
              . Copie <code className="font-mono">.env.example</code> para{" "}
              <code className="font-mono">.env.local</code> e adicione as chaves quando quiser ativar.
            </p>
          </div>
        </Card>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h2 className="font-serif text-xl font-medium text-[#171717]">
            Dados locais da biblioteca
          </h2>
          <p className="mt-1 text-xs text-[#858585]">
            Os projetos criados neste protótipo são guardados no <code className="font-mono">localStorage</code> do navegador.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={handleResetDemo}>
          <RotateCcw className="h-3.5 w-3.5" />
          Repor projetos de demonstração
        </Button>
      </Card>
    </div>
  );
}
