"use client";

import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

type Tier = "essential" | "prestige" | "signature";

const TIERS: Record<Tier, { label: string; ratePerSqm: number; desc: string }> = {
  essential: { label: "Essential", ratePerSqm: 650, desc: "Refresh elegante" },
  prestige: { label: "Prestige", ratePerSqm: 1150, desc: "Padrão 5 estrelas" },
  signature: { label: "Signature", ratePerSqm: 1850, desc: "Peças de autor" },
};

const CATEGORIES = [
  { label: "Mobiliário & Marcenaria", share: 0.34 },
  { label: "Pavimento, Paredes & Revestimentos", share: 0.22 },
  { label: "Iluminação & Elétrica", share: 0.14 },
  { label: "Têxteis & Cortinados", share: 0.11 },
  { label: "Decoração & Arte", share: 0.08 },
  { label: "Mão de Obra & Gestão", share: 0.11 },
];

interface BudgetEstimatorProps {
  roomType: string;
}

export function BudgetEstimator({ roomType }: BudgetEstimatorProps) {
  const [area, setArea] = useState(32);
  const [tier, setTier] = useState<Tier>("prestige");

  const outdoorMultiplier = useMemo(() => {
    const l = roomType.toLowerCase();
    if (l.includes("piscina")) return 1.35;
    if (l.includes("cozinha")) return 1.25;
    if (l.includes("banho")) return 1.2;
    return 1.0;
  }, [roomType]);

  const rate = Math.round(TIERS[tier].ratePerSqm * outdoorMultiplier);
  const total = area * rate;

  const fmt = (n: number) =>
    new Intl.NumberFormat("pt-PT", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4 border-b border-[#D8CBB8]/60 pb-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
            Calculadora Determinística · Sem IA
          </p>
          <h2 className="mt-1 font-serif text-2xl font-medium text-[#171717]">
            Estimativa de Orçamento
          </h2>
        </div>
        <Calculator className="h-4 w-4 text-[#C5A46D]" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="budget-area"
            className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]"
          >
            Área do espaço ({area} m²)
          </label>
          <input
            id="budget-area"
            type="range"
            min={10}
            max={250}
            step={2}
            value={area}
            onChange={(e) => setArea(Number(e.target.value))}
            className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#D8CBB8] accent-[#C5A46D]"
          />
        </div>

        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]">
            Nível de acabamento
          </p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {(Object.keys(TIERS) as Tier[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setTier(k)}
                className={cn(
                  "rounded-sm border px-2 py-2 text-center text-[11px] font-medium transition-colors cursor-pointer",
                  tier === k
                    ? "border-[#171717] bg-[#171717] text-[#C5A46D]"
                    : "border-[#D8CBB8] bg-[#F6F3ED]/60 text-[#5C5347] hover:border-[#C5A46D]"
                )}
              >
                {TIERS[k].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Total KPI */}
      <div className="mt-5 flex flex-wrap items-end justify-between gap-3 rounded-sm bg-[#171717] p-5 text-[#F6F3ED]">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#C5A46D]">
            Investimento Total Indicativo
          </p>
          <p className="mt-1 font-serif text-4xl font-medium">{fmt(total)}</p>
        </div>
        <div className="text-right text-xs text-[#D8CBB8]/80">
          <p>{fmt(rate)} / m²</p>
          <p>{TIERS[tier].desc}</p>
        </div>
      </div>

      {/* Breakdown */}
      <ul className="mt-5 space-y-2.5 text-xs">
        {CATEGORIES.map((c) => {
          const amount = total * c.share;
          return (
            <li key={c.label} className="space-y-1">
              <div className="flex justify-between gap-2">
                <span className="text-[#5C5347]">{c.label}</span>
                <span className="font-medium text-[#171717]">
                  {fmt(amount)} ({Math.round(c.share * 100)}%)
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-[#F6F3ED]">
                <div
                  className="h-full bg-[#C5A46D]"
                  style={{ width: `${Math.round(c.share * 100)}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-[10px] leading-relaxed text-[#858585]">
        * Estimativa preliminar automática para apoio à decisão. Não substitui orçamento formal de fornecedores ou empreiteiro.
      </p>
    </Card>
  );
}
