import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DESIGN_CONCEPTS } from "@/data/concepts";

const AUDIENCES = [
  "Hotéis de 5 estrelas & resorts",
  "Casas & villas de luxo",
  "Apartamentos & penthouses",
  "Restaurantes, cafés & lounges",
  "Escritórios & espaços corporativos",
  "Promotores & imobiliárias",
  "Arquitetos & designers de interiores",
  "Proprietários & investidores",
];

export function LandingConceptsAndAudience() {
  return (
    <section
      id="conceitos"
      className="border-y border-[#D8CBB8]/70 bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1320px] px-6 sm:px-10">
        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C5A46D]">
              Curadoria Exclusiva
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-[#171717] sm:text-5xl">
              Quatro linhas estéticas para hotelaria, residências e espaços comerciais.
            </h2>
          </div>
          <Link
            href="/estilos"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#171717] hover:text-[#C5A46D]"
          >
            Ver catálogo completo
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
          {DESIGN_CONCEPTS.map((concept) => (
            <Link
              key={concept.id}
              href={`/novo-projeto?conceito=${concept.id}`}
              className="group overflow-hidden rounded-sm border border-[#D8CBB8]/80 bg-[#F6F3ED]/40 transition-all hover:border-[#C5A46D]"
            >
              <div className="grid grid-cols-[1.5fr_0.5fr] gap-px bg-white">
                <div className="aspect-[16/10] overflow-hidden bg-[#171717]">
                  <img
                    src={concept.images[0]}
                    alt={concept.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="overflow-hidden bg-[#171717]">
                  <img
                    src={concept.images[1] ?? concept.images[0]}
                    alt={`${concept.name} — ambiente alternativo`}
                    className="h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-[1.06]"
                  />
                </div>
              </div>
              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-serif text-2xl font-medium tracking-[0.03em] text-[#171717]">
                    {concept.name}
                  </h3>
                  <div className="flex items-center gap-1.5">
                    {concept.palette.map((hex) => (
                      <span
                        key={hex}
                        className="h-3.5 w-3.5 rounded-full border border-[#D8CBB8]"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#5C5347]">
                  {concept.description}
                </p>
                <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#8A6D3B]">
                  Ideal para: {concept.idealFor}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Target Audience strip */}
        <div className="mt-16 rounded-sm border border-[#D8CBB8]/70 bg-[#F6F3ED] p-7">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
            Concebido para
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {AUDIENCES.map((item) => (
              <span
                key={item}
                className="rounded-sm border border-[#D8CBB8] bg-white px-4 py-2 text-xs font-medium text-[#171717]"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
