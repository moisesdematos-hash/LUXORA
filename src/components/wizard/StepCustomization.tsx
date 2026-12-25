"use client";

import type { CustomizationConfig } from "@/lib/types";
import { CUSTOMIZATION_OPTIONS } from "@/data/customization";
import { Card } from "@/components/ui/Card";

interface StepCustomizationProps {
  value: CustomizationConfig;
  onChange: (next: CustomizationConfig) => void;
}

const FIELDS: Array<{
  key: keyof Omit<CustomizationConfig, "additionalNotes">;
  label: string;
}> = [
  { key: "bedType", label: "Tipo de cama" },
  { key: "headboard", label: "Cabeceira" },
  { key: "colorPalette", label: "Paleta de cores" },
  { key: "flooring", label: "Pavimento" },
  { key: "walls", label: "Paredes" },
  { key: "curtains", label: "Cortinas" },
  { key: "lighting", label: "Iluminação" },
  { key: "furniture", label: "Mobiliário" },
  { key: "decor", label: "Elementos decorativos" },
];

const fieldBase =
  "mt-1.5 w-full rounded-sm border border-[#D8CBB8] bg-white px-3.5 py-2.5 text-sm text-[#171717] transition-colors focus:border-[#C5A46D] focus:outline-none";

export function StepCustomization({ value, onChange }: StepCustomizationProps) {
  const updateField = <K extends keyof CustomizationConfig>(
    key: K,
    val: CustomizationConfig[K]
  ) => onChange({ ...value, [key]: val });

  return (
    <Card className="p-6 sm:p-8">
      <div className="border-b border-[#D8CBB8]/60 pb-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C5A46D]">
          Etapa 4 de 5
        </p>
        <h2 className="mt-1 font-serif text-2xl font-medium text-[#171717] sm:text-3xl">
          Personalização de materiais e atmosfera
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#858585]">
          Ajuste cada elemento do projeto de interiores para refletir a assinatura do seu hotel.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {FIELDS.map(({ key, label }) => (
          <div key={key}>
            <label
              htmlFor={`cust-${key}`}
              className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]"
            >
              {label}
            </label>
            <select
              id={`cust-${key}`}
              value={value[key]}
              onChange={(e) => updateField(key, e.target.value)}
              className={fieldBase}
            >
              {CUSTOMIZATION_OPTIONS[key].map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <label
          htmlFor="additionalNotes"
          className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]"
        >
          Instruções adicionais
        </label>
        <textarea
          id="additionalNotes"
          rows={4}
          value={value.additionalNotes}
          onChange={(e) => updateField("additionalNotes", e.target.value)}
          placeholder="Descreva como gostaria de transformar este quarto..."
          className={fieldBase}
        />
      </div>
    </Card>
  );
}
