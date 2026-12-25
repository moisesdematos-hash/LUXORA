import type { ProjectStatus } from "./types";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatDatePT(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("pt-PT", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export const STATUS_META: Record<
  ProjectStatus,
  { label: string; className: string }
> = {
  concluido: {
    label: "Concluído",
    className: "bg-[#C5A46D]/15 text-[#8A6D3B] border-[#C5A46D]/40",
  },
  em_revisao: {
    label: "Em Revisão",
    className: "bg-[#D8CBB8]/40 text-[#5C4E3C] border-[#D8CBB8]",
  },
  apresentado: {
    label: "Apresentado",
    className: "bg-[#171717] text-[#F6F3ED] border-[#171717]",
  },
  rascunho: {
    label: "Rascunho",
    className: "bg-white text-[#858585] border-[#D8CBB8]/80",
  },
};
