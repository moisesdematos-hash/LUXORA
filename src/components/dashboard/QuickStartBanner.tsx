import Link from "next/link";
import { ArrowRight, Upload, SlidersHorizontal, Sparkles } from "lucide-react";

const SHORTCUTS = [
  {
    title: "Carregar fotografia",
    description: "Inicie com a foto de um quarto standard (JPG, PNG ou WebP).",
    href: "/novo-projeto",
    icon: Upload,
  },
  {
    title: "Escolher conceito",
    description: "Compare 4 linhas estéticas concebidas para hotelaria 5 estrelas.",
    href: "/estilos",
    icon: Sparkles,
  },
  {
    title: "Personalizar materiais",
    description: "Defina cabeceira, paleta, pavimento, cortinas e iluminação.",
    href: "/novo-projeto",
    icon: SlidersHorizontal,
  },
];

export function QuickStartBanner() {
  return (
    <section className="overflow-hidden rounded-sm border border-[#171717] bg-[#171717] text-[#F6F3ED]">
      <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr]">
        <div className="flex flex-col justify-between p-7 sm:p-10">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C5A46D]">
              Estúdio Inteligente · Hotelaria 5 Estrelas
            </p>
            <h1 className="mt-3 font-serif text-3xl font-medium leading-[1.15] text-[#F6F3ED] sm:text-5xl">
              Transforme quartos standard em experiências memoráveis.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D8CBB8]/85">
              Carregue a fotografia atual do quarto, selecione um conceito de assinatura e
              visualize uma proposta de renovação com rigor arquitetónico e identidade de luxo.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/novo-projeto"
              className="inline-flex items-center gap-2 rounded-sm border border-[#C5A46D] bg-[#C5A46D] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#171717] transition-colors hover:bg-[#B8955C]"
            >
              Criar Novo Projeto
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/projetos/proj-palacio-avenida-402"
              className="inline-flex items-center gap-2 rounded-sm border border-white/20 bg-transparent px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F6F3ED] transition-colors hover:border-[#C5A46D] hover:text-[#C5A46D]"
            >
              Ver Demonstração
            </Link>
          </div>
        </div>

        <div className="relative hidden min-h-[300px] lg:block">
          <img
            src="/images/champagne-elegance.jpg"
            alt="Suíte de luxo Champagne Elegance"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#171717] via-[#171717]/20 to-transparent" />
          <div className="absolute bottom-5 right-5 rounded-sm border border-white/15 bg-[#171717]/80 px-3.5 py-2 backdrop-blur-sm">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#C5A46D]">
              Conceito em destaque
            </p>
            <p className="font-serif text-sm text-[#F6F3ED]">Champagne Elegance</p>
          </div>
        </div>
      </div>

      {/* Shortcuts strip */}
      <div className="grid grid-cols-1 divide-y divide-white/10 border-t border-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {SHORTCUTS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              href={item.href}
              className="group flex items-start gap-3.5 px-6 py-5 transition-colors hover:bg-white/[0.04]"
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" />
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#F6F3ED] transition-colors group-hover:text-[#C5A46D]">
                  {item.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#858585]">
                  {item.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
