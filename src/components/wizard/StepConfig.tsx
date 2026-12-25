"use client";

import { Card } from "@/components/ui/Card";
import {
  ESTABLISHMENT_TYPES,
  HOTEL_CATEGORIES,
  ROOM_TYPES,
  DESIRED_STYLES,
} from "@/data/customization";

export interface ProjectConfigForm {
  projectName: string;
  hotelName: string;
  establishmentType: string;
  category: string;
  roomType: string;
  desiredStyle: string;
}

interface StepConfigProps {
  value: ProjectConfigForm;
  onChange: (next: ProjectConfigForm) => void;
  errors: Partial<Record<keyof ProjectConfigForm, string>>;
}

const fieldBase =
  "mt-1.5 w-full rounded-sm border border-[#D8CBB8] bg-white px-3.5 py-2.5 text-sm text-[#171717] placeholder:text-[#858585]/70 transition-colors focus:border-[#C5A46D] focus:outline-none";

const labelBase =
  "block text-[11px] font-medium uppercase tracking-[0.14em] text-[#171717]";

export function StepConfig({ value, onChange, errors }: StepConfigProps) {
  const update = <K extends keyof ProjectConfigForm>(
    key: K,
    val: ProjectConfigForm[K]
  ) => onChange({ ...value, [key]: val });

  return (
    <Card className="p-6 sm:p-8">
      <div className="border-b border-[#D8CBB8]/60 pb-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C5A46D]">
          Etapa 1 de 5
        </p>
        <h2 className="mt-1 font-serif text-2xl font-medium text-[#171717] sm:text-3xl">
          Configuração do projeto
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#858585]">
          Transforme um quarto standard numa experiência de alojamento sofisticada, confortável e memorável.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="projectName" className={labelBase}>
            Nome do projeto *
          </label>
          <input
            id="projectName"
            type="text"
            value={value.projectName}
            onChange={(e) => update("projectName", e.target.value)}
            placeholder="Ex.: Suíte Deluxe 405 — Renovação"
            className={fieldBase}
          />
          {errors.projectName && (
            <p className="mt-1 text-xs text-red-700">{errors.projectName}</p>
          )}
        </div>

        <div>
          <label htmlFor="hotelName" className={labelBase}>
            Nome do hotel *
          </label>
          <input
            id="hotelName"
            type="text"
            value={value.hotelName}
            onChange={(e) => update("hotelName", e.target.value)}
            placeholder="Ex.: Grand Palácio Avenida"
            className={fieldBase}
          />
          {errors.hotelName && (
            <p className="mt-1 text-xs text-red-700">{errors.hotelName}</p>
          )}
        </div>

        <div>
          <label htmlFor="establishmentType" className={labelBase}>
            Tipo de estabelecimento
          </label>
          <select
            id="establishmentType"
            value={value.establishmentType}
            onChange={(e) => update("establishmentType", e.target.value)}
            className={fieldBase}
          >
            {ESTABLISHMENT_TYPES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="category" className={labelBase}>
            Categoria
          </label>
          <select
            id="category"
            value={value.category}
            onChange={(e) => update("category", e.target.value)}
            className={fieldBase}
          >
            {HOTEL_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="roomType" className={labelBase}>
            Tipo de quarto
          </label>
          <select
            id="roomType"
            value={value.roomType}
            onChange={(e) => update("roomType", e.target.value)}
            className={fieldBase}
          >
            {ROOM_TYPES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="desiredStyle" className={labelBase}>
            Estilo pretendido
          </label>
          <select
            id="desiredStyle"
            value={value.desiredStyle}
            onChange={(e) => update("desiredStyle", e.target.value)}
            className={fieldBase}
          >
            {DESIRED_STYLES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>
    </Card>
  );
}
