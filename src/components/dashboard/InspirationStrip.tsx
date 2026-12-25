import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DESIGN_CONCEPTS } from "@/data/concepts";
import { Card } from "@/components/ui/Card";

export function InspirationStrip() {
  return (
    <section aria-label="Galeria de inspirações" className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C5A46D]">
            Curadoria Visual
          </p>
          <h2 className="mt-1 font-serif text-2xl font-medium text-[#171717] sm:text-3xl">
            Conceitos de referência
          </h2>
        </div>
        <Link
          href="/estilos"
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#171717] underline-offset-4 transition-colors hover:text-[#C5A46D] hover:underline"
        >
          Explorar estilos
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {DESIGN_CONCEPTS.map((concept) => (
          <Link
            key={concept.id}
            href={`/novo-projeto?conceito=${concept.id}`}
            className="group block"
          >
            <Card className="h-full overflow-hidden transition-all duration-200 hover:border-[#C5A46D]/70">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#D8CBB8]/30">
                <img
                  src={concept.image}
                  alt={concept.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-4">
                <h3 className="font-serif text-lg font-medium tracking-[0.04em] text-[#171717] transition-colors group-hover:text-[#8A6D3B]">
                  {concept.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#858585]">
                  {concept.subtitle}
                </p>
                <div className="mt-3.5 flex items-center gap-1.5">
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
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
