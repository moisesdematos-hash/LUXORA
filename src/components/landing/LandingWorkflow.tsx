import {
  Camera,
  Palette,
  Presentation,
  ScanSearch,
  Sofa,
  Building2,
  Box,
  Sparkles,
  FileText,
} from "lucide-react";

const STEPS = [
  {
    num: "01",
    icon: Camera,
    title: "Fotografe ou envie a planta",
    desc: "Carregue a fotografia real de um quarto standard (JPG, PNG ou WebP) ou uma planta baixa. O AI Room Scanner identifica a divisão e os elementos visíveis.",
  },
  {
    num: "02",
    icon: Palette,
    title: "Defina conceito e acabamentos",
    desc: "Escolha um dos 4 conceitos de assinatura, personalize as 11 categorias de mobiliário, lighting designer e dê instruções específicas de transformação.",
  },
  {
    num: "03",
    icon: Presentation,
    title: "Compare, passeie em 3D e exporte",
    desc: "Avalie o Antes & Depois com slider, explore a maquete 3D em Tour 4D e exporte um dossiê executivo A4 pronto para direção e investidores.",
  },
];

const FEATURES = [
  {
    icon: ScanSearch,
    title: "AI Room Scanner",
    desc: "Classifica automaticamente o espaço e deteta cama, sofá, janela, cortinas, pavimento e iluminação.",
  },
  {
    icon: Sofa,
    title: "Furniture Studio",
    desc: "11 categorias hoteleiras com seleção de região de foco no canvas e pedidos rápidos de 1 clique.",
  },
  {
    icon: Building2,
    title: "Brand Identity Engine",
    desc: "Aplique a mesma identidade visual a todos os quartos e suites de um empreendimento em segundos.",
  },
  {
    icon: Box,
    title: "Interiores & Exteriores",
    desc: "Cobertura completa: quartos, salas, cozinhas, quartos infantis, varandas, jardins, quintais e piscinas.",
  },
  {
    icon: FileText,
    title: "Dossiê Executivo PDF",
    desc: "Apresentações individuais ou multi-quarto com pranchas Antes & Depois e paleta hexadecimal copiável.",
  },
  {
    icon: Sparkles,
    title: "Cascata Resiliente de IA",
    desc: "Suporte plugável a Google Gemini (Primário), OpenAI (Backup 1), OpenRouter (Backup 2) e fallback demo.",
  },
];

export function LandingWorkflow() {
  return (
    <>
      {/* How it works */}
      <section
        id="como-funciona"
        className="border-y border-[#D8CBB8]/70 bg-[#171717] py-20 text-[#F6F3ED] sm:py-24"
      >
        <div className="mx-auto max-w-[1320px] px-6 sm:px-10">
          <div className="mb-14 max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C5A46D]">
              Fluxo de Trabalho
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium sm:text-5xl">
              Da ideia à apresentação executiva em três etapas.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="rounded-sm border border-white/10 bg-white/[0.03] p-7 transition-colors hover:border-[#C5A46D]/60"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-4xl font-medium text-[#C5A46D]">
                      {step.num}
                    </span>
                    <Icon className="h-5 w-5 text-[#D8CBB8]/60" />
                  </div>
                  <h3 className="mt-6 font-serif text-2xl font-medium text-[#F6F3ED]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#D8CBB8]/80">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Platform capabilities */}
      <section
        id="plataforma"
        className="mx-auto max-w-[1320px] px-6 py-20 sm:px-10 sm:py-24"
      >
        <div className="mb-12 max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C5A46D]">
            Plataforma Completa
          </p>
          <h2 className="mt-2 font-serif text-4xl font-medium text-[#171717] sm:text-5xl">
            Muito mais do que gerar imagens.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-sm border border-[#D8CBB8]/80 bg-white p-6 transition-colors hover:border-[#C5A46D]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#C5A46D]/40 bg-[#C5A46D]/10 text-[#C5A46D]">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="mt-4 font-serif text-2xl font-medium text-[#171717]">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#858585]">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
