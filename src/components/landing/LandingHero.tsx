import Link from "next/link";
import { ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";

const METRICS = [
  { value: "04", label: "Conceitos de Assinatura" },
  { value: "11", label: "Categorias de Mobiliário" },
  { value: "3D / 4D", label: "Passeio Virtual Interativo" },
  { value: "PDF A4", label: "Dossiês para Investidores" },
];

export function LandingHero() {
  return (
    <section className="relative overflow-hidden bg-[#171717] text-[#F6F3ED]">
      <div className="absolute inset-0">
        <img
          src="/images/champagne-elegance.jpg"
          alt="Suíte 5 estrelas Champagne Elegance"
          className="h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-[#171717]/65 to-[#171717]/55" />
      </div>

      <div className="relative mx-auto max-w-[1320px] px-6 py-20 sm:px-10 sm:py-28 lg:py-32">
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-sm border border-[#C5A46D]/40 bg-[#C5A46D]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C5A46D]">
              AI Interior Design &amp; 3D Studio
            </p>
            <h1 className="mt-6 font-serif text-5xl font-medium leading-[1.06] tracking-[0.01em] sm:text-6xl lg:text-7xl">
              Transforme qualquer espaço em{" "}
              <span className="italic text-[#C5A46D]">uma experiência de 5 estrelas.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#D8CBB8]/90 sm:text-lg">
              Estúdio inteligente de design de interiores para <strong>hotéis, casas e villas de luxo, apartamentos, restaurantes, escritórios executivos e promotores imobiliários</strong>. Visualize renovações reais Antes &amp; Depois, maquetes 3D com passeio virtual e dossiês executivos.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/novo-projeto"
                className="inline-flex items-center gap-2.5 rounded-sm bg-[#C5A46D] px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] transition-colors hover:bg-[#B8955C]"
              >
                Criar Novo Projeto
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/planta-3d"
                className="inline-flex items-center gap-2 rounded-sm border border-white/25 bg-white/[0.03] px-6 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[#F6F3ED] transition-colors hover:border-[#C5A46D] hover:text-[#C5A46D]"
              >
                Explorar Planta 3D
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <p className="mt-6 inline-flex items-center gap-2 text-xs text-[#D8CBB8]/70">
              <ShieldCheck className="h-4 w-4 text-[#C5A46D]" />
              Preserva paredes, janelas, portas e proporções originais · Pronto para PWA
            </p>
          </div>

          {/* Floating editorial preview card */}
          <div className="hidden overflow-hidden rounded-sm border border-[#C5A46D]/40 bg-[#171717]/85 shadow-2xl backdrop-blur-sm lg:block">
            <img
              src="/images/modern-prestige-2.jpg"
              alt="Suíte Modern Prestige ao entardecer"
              className="aspect-[16/10] w-full object-cover"
            />
            <div className="p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                Estúdio em Destaque
              </p>
              <p className="mt-1 font-serif text-xl text-[#F6F3ED]">
                Modern Prestige · Ala Executiva
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-[#858585]">
                <span>Renderização com IA + 3D</span>
                <Link
                  href="/projetos/proj-miramar-torre-norte"
                  className="text-[#C5A46D] hover:underline"
                >
                  Abrir projeto →
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Metrics strip */}
        <div className="mt-20 grid grid-cols-2 gap-6 border-t border-white/15 pt-8 sm:grid-cols-4">
          {METRICS.map((m) => (
            <div key={m.label}>
              <p className="font-serif text-3xl font-medium text-[#C5A46D] sm:text-4xl">
                {m.value}
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#D8CBB8]/75">
                {m.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
