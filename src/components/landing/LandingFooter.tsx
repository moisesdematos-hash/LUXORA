import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="bg-[#171717] text-[#F6F3ED]">
      {/* Final CTA */}
      <div className="mx-auto flex max-w-[1320px] flex-col items-center px-6 py-20 text-center sm:px-10 sm:py-24">
        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A46D]">
          LUXORA HOSPITALITY AI
        </p>
        <h2 className="mt-4 max-w-2xl font-serif text-4xl font-medium leading-tight sm:text-5xl">
          Pronto para elevar a experiência do seu próximo espaço?
        </h2>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D8CBB8]/80">
          Para hotéis, casas e villas de luxo, restaurantes, escritórios ou projetos
          imobiliários — crie propostas visuais, passeie em 3D e exporte dossiês PDF.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Link
            href="/novo-projeto"
            className="inline-flex items-center gap-2 rounded-sm bg-[#C5A46D] px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] transition-colors hover:bg-[#B8955C]"
          >
            Criar Novo Projeto
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-sm border border-white/25 px-7 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[#F6F3ED] transition-colors hover:border-[#C5A46D] hover:text-[#C5A46D]"
          >
            Entrar no Dashboard
          </Link>
        </div>
      </div>

      {/* Multi-column footer */}
      <div className="border-t border-white/10">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#C5A46D]/60 bg-[#C5A46D]/10 font-serif text-base font-semibold text-[#C5A46D]">
                L
              </span>
              <span className="font-serif text-lg tracking-[0.16em]">LUXORA</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#858585]">
              Transforming Hotel Spaces into Luxury Experiences.
            </p>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
              Estúdio
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[#D8CBB8]/80">
              <li><Link href="/" className="hover:text-[#C5A46D]">Dashboard</Link></li>
              <li><Link href="/novo-projeto" className="hover:text-[#C5A46D]">Novo Projeto</Link></li>
              <li><Link href="/projetos" className="hover:text-[#C5A46D]">Meus Projetos</Link></li>
              <li><Link href="/hoteis" className="hover:text-[#C5A46D]">Hotéis &amp; Suites</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
              Ferramentas
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[#D8CBB8]/80">
              <li><Link href="/planta-3d" className="hover:text-[#C5A46D]">Planta 3D &amp; Tour 4D</Link></li>
              <li><Link href="/estilos" className="hover:text-[#C5A46D]">Estilos de Design</Link></li>
              <li><Link href="/galeria" className="hover:text-[#C5A46D]">Galeria de Inspiração</Link></li>
              <li><Link href="/apresentacoes" className="hover:text-[#C5A46D]">Apresentações PDF</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
              Sistema
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[#D8CBB8]/80">
              <li><Link href="/definicoes" className="hover:text-[#C5A46D]">Definições &amp; API</Link></li>
              <li><a href="#faq" className="hover:text-[#C5A46D]">Perguntas Frequentes</a></li>
              <li><a href="#planos" className="hover:text-[#C5A46D]">Planos Indicativos</a></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-6 py-5 text-[11px] uppercase tracking-[0.14em] text-[#858585] sm:px-10">
          <span>© LUXORA HOSPITALITY AI</span>
          <span>Protótipo SaaS Premium · PWA Ready</span>
        </div>
      </div>
    </footer>
  );
}
