"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { DESIGN_CONCEPTS } from "@/data/concepts";
import { SPACE_GALLERY_ENTRIES } from "@/data/space-images";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

const GALLERY_ITEMS = [
  ...DESIGN_CONCEPTS.flatMap((c) =>
    c.images.map((img, idx) => ({
      id: `${c.id}-${idx + 1}`,
      title: idx === 0 ? c.name : `${c.name} · Ambiente ${idx + 1}`,
      category: c.id,
      group: "conceitos",
      subtitle:
        idx === 0 ? c.subtitle : `Variação de atmosfera e iluminação · ${c.subtitle}`,
      image: img,
      idealFor: c.idealFor,
    }))
  ),
  ...SPACE_GALLERY_ENTRIES.map((s) => ({
    id: s.id,
    title: s.title,
    category: s.group,
    group: s.group,
    subtitle: s.subtitle,
    image: s.image,
    idealFor: s.idealFor,
  })),
  {
    id: "ref-before",
    title: "Referência Base · Quarto Standard",
    category: "referencia",
    group: "referencia",
    subtitle: "Ponto de partida típico para renovação arquitetónica",
    image: "/images/room-before.jpg",
    idealFor: "Comparação Antes & Depois",
  },
];

export default function GaleriaPage() {
  const [filter, setFilter] = useState<string>("todos");
  const [preview, setPreview] = useState<(typeof GALLERY_ITEMS)[number] | null>(
    null
  );

  const visible =
    filter === "todos"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter(
          (item) => item.category === filter || item.group === filter
        );

  return (
    <div className="animate-luxora-in space-y-8">
      <PageHeader
        eyebrow={`Referências Visuais · ${GALLERY_ITEMS.length} Fotografias`}
        title="Galeria de Inspiração"
        description="Biblioteca completa de interiores e exteriores de luxo: quartos, salas, cozinhas, quartos infantis, corredores, entradas, varandas, quintais, jardins e piscinas."
      />

      <div className="flex flex-wrap gap-2">
        {[
          { id: "todos", label: `Todas (${GALLERY_ITEMS.length})` },
          { id: "interiores", label: "Interiores (8)" },
          { id: "exteriores", label: "Exteriores & Piscinas (4)" },
          ...DESIGN_CONCEPTS.map((c) => ({ id: c.id, label: c.name })),
          { id: "referencia", label: "Base Standard" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={cn(
              "rounded-sm border px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.1em] transition-colors cursor-pointer",
              filter === item.id
                ? "border-[#171717] bg-[#171717] text-[#F6F3ED]"
                : "border-[#D8CBB8] bg-white text-[#858585] hover:border-[#C5A46D] hover:text-[#171717]"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((item) => (
          <Card key={item.id} className="group overflow-hidden">
            <button
              type="button"
              onClick={() => setPreview(item)}
              className="block w-full text-left cursor-pointer"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#D8CBB8]/30">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
                  {item.idealFor}
                </p>
                <h2 className="mt-1 font-serif text-xl font-medium text-[#171717]">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs text-[#858585]">{item.subtitle}</p>
              </div>
            </button>
          </Card>
        ))}
      </div>

      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/90 p-5 backdrop-blur-sm"
          onClick={() => setPreview(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-sm border border-[#C5A46D]/40 bg-[#171717]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <img
                src={preview.image}
                alt={preview.title}
                className="max-h-[70vh] w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="absolute right-4 top-4 rounded-sm bg-black/60 p-2 text-white hover:text-[#C5A46D] cursor-pointer"
                aria-label="Fechar imagem"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 text-[#F6F3ED]">
              <div>
                <h3 className="font-serif text-2xl font-medium">{preview.title}</h3>
                <p className="text-xs text-[#D8CBB8]/80">{preview.subtitle}</p>
              </div>
              <Link
                href={
                  preview.group === "conceitos"
                    ? `/novo-projeto?conceito=${preview.category}`
                    : "/novo-projeto"
                }
                className="inline-flex items-center gap-2 rounded-sm bg-[#C5A46D] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#171717] hover:bg-[#B8955C]"
              >
                Criar projeto inspirado
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
