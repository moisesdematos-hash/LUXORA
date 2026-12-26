"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    name: "Studio Individual",
    subtitle: "Proprietários, casas, apartamentos & designers independentes",
    price: "Sob consulta",
    highlight: false,
    items: [
      "Projetos residenciais ou comerciais",
      "4 conceitos de assinatura",
      "Comparador Antes & Depois interativo",
      "Exportação de dossiê individual em PDF",
    ],
  },
  {
    name: "Grand Hospitality",
    subtitle: "Hotéis, villas de luxo, imobiliárias & renovações integrais",
    price: "Plano Recomendado",
    highlight: true,
    items: [
      "AI Room Scanner + Furniture Studio (11 categorias)",
      "Brand Identity Engine (unificação de espaços)",
      "Comparador de 2 conceitos lado a lado",
      "Dossiê multi-divisão para clientes e investidores",
      "Cascata resiliente (Gemini → OpenAI → OpenRouter)",
    ],
  },
  {
    name: "Enterprise",
    subtitle: "Grupos hoteleiros, construtoras & gabinetes de arquitetura",
    price: "Personalizado",
    highlight: false,
    items: [
      "Múltiplos empreendimentos e marcas",
      "Conceitos exclusivos à medida",
      "Armazenamento em cloud e SSO",
      "Suporte dedicado de arquitetura",
    ],
  },
];

const FAQS = [
  {
    q: "A IA preserva janelas, portas, paredes e proporções do espaço original?",
    a: "Sim. O prompt arquitetónico do LUXORA instrui explicitamente o motor de edição (Gemini/OpenAI/OpenRouter) a manter a geometria original e transformar apenas decoração, mobiliário, iluminação e revestimentos.",
  },
  {
    q: "Funciona também para casas, apartamentos, restaurantes e escritórios?",
    a: "Sim. Embora tenha nascido com rigor de hotelaria 5 estrelas, o Furniture Studio (17 categorias) cobre igualmente residências, villas privadas, cozinhas, salas de jantar, quartos infantis, jardins, quintais, piscinas e escritórios.",
  },
  {
    q: "Posso usar para um empreendimento inteiro com vários espaços?",
    a: "Sim. O módulo Hotéis & Suites (/hoteis) agrupa automaticamente divisões por empreendimento, aplica uma identidade visual coerente em 1 clique e exporta um único dossiê executivo PDF.",
  },
  {
    q: "Preciso de instalar algum programa no computador?",
    a: "Não. O LUXORA funciona diretamente no browser e também suporta instalação como aplicação PWA em desktop, tablet e telemóvel.",
  },
  {
    q: "O que acontece se a API de IA falhar durante uma apresentação?",
    a: "A arquitetura em cascata faz failover automático entre fornecedores configurados e, em último caso, ativa o modo demonstrativo local para garantir continuidade total.",
  },
  {
    q: "Este protótipo já cobra alguma subscrição?",
    a: "Não. Os planos acima são indicativos para a fase comercial. O protótipo atual não inclui cobrança nem faturação automática.",
  },
];

export function LandingPricingAndFaq() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-[1320px] space-y-24 px-6 py-20 sm:px-10 sm:py-24">
      {/* Pricing showcase */}
      <section id="planos">
        <div className="mb-12 max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C5A46D]">
            Modelos Comerciais Indicativos
          </p>
          <h2 className="mt-2 font-serif text-4xl font-medium text-[#171717] sm:text-5xl">
            Estruturado para residências, hotéis, imobiliárias e arquitetura.
          </h2>
          <p className="mt-2 text-xs text-[#858585]">
            * Valores e pacotes indicativos para versão comercial — sem cobrança ativa neste protótipo.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "flex flex-col rounded-sm border p-7",
                plan.highlight
                  ? "border-[#C5A46D] bg-[#171717] text-[#F6F3ED] shadow-xl"
                  : "border-[#D8CBB8] bg-white text-[#171717]"
              )}
            >
              <p
                className={cn(
                  "text-[10px] font-semibold uppercase tracking-[0.2em]",
                  plan.highlight ? "text-[#C5A46D]" : "text-[#858585]"
                )}
              >
                {plan.price}
              </p>
              <h3 className="mt-2 font-serif text-3xl font-medium">{plan.name}</h3>
              <p
                className={cn(
                  "mt-1.5 text-xs",
                  plan.highlight ? "text-[#D8CBB8]/80" : "text-[#858585]"
                )}
              >
                {plan.subtitle}
              </p>

              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {plan.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" />
                    <span
                      className={
                        plan.highlight ? "text-[#F6F3ED]/90" : "text-[#5C5347]"
                      }
                    >
                      {item}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href="/novo-projeto"
                className={cn(
                  "mt-8 inline-flex items-center justify-center gap-2 rounded-sm px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors",
                  plan.highlight
                    ? "bg-[#C5A46D] text-[#171717] hover:bg-[#B8955C]"
                    : "bg-[#171717] text-[#F6F3ED] hover:bg-[#C5A46D] hover:text-[#171717]"
                )}
              >
                Experimentar no Estúdio
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="grid grid-cols-1 gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C5A46D]">
            Perguntas Frequentes
          </p>
          <h2 className="mt-2 font-serif text-4xl font-medium text-[#171717]">
            Respostas diretas para decisores.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#858585]">
            Transparência sobre capacidades técnicas, arquitetura de IA e estado atual do protótipo.
          </p>
        </div>

        <div className="divide-y divide-[#D8CBB8] rounded-sm border border-[#D8CBB8] bg-white">
          {FAQS.map((faq, idx) => {
            const open = openFaq === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                >
                  <span className="font-serif text-xl font-medium text-[#171717]">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-[#C5A46D] transition-transform duration-200",
                      open && "rotate-180"
                    )}
                  />
                </button>
                {open && (
                  <p className="px-6 pb-5 text-sm leading-relaxed text-[#5C5347]">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
