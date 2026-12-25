import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DESIGN_CONCEPTS } from "@/data/concepts";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";

export default function EstilosPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Curadoria de Assinatura"
        title="Estilos de Design"
        description="Explore os quatro conceitos visuais desenvolvidos especificamente para transformar quartos standard em experiências de hotelaria de cinco estrelas."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {DESIGN_CONCEPTS.map((concept) => (
          <Card key={concept.id} className="overflow-hidden">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#D8CBB8]/30">
              <img
                src={concept.image}
                alt={concept.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C5A46D]">
                {concept.idealFor}
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-medium tracking-[0.02em] text-[#171717]">
                {concept.name}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5C5347]">
                {concept.description}
              </p>

              <ul className="mt-4 space-y-1.5 text-xs text-[#858585]">
                {concept.highlights.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#D8CBB8]/60 pt-5">
                <div className="flex items-center gap-2">
                  {concept.palette.map((hex) => (
                    <div key={hex} className="flex items-center gap-1.5">
                      <span
                        className="h-5 w-5 rounded-full border border-[#D8CBB8]"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    </div>
                  ))}
                </div>
                <Link
                  href={`/novo-projeto?conceito=${concept.id}`}
                  className="inline-flex items-center gap-2 rounded-sm border border-[#171717] bg-[#171717] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F6F3ED] transition-colors hover:bg-[#C5A46D] hover:border-[#C5A46D] hover:text-[#171717]"
                >
                  Usar este conceito
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
