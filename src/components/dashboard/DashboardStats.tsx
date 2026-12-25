import { FolderKanban, Sparkles, CheckCircle2, Layers } from "lucide-react";
import { Card } from "@/components/ui/Card";

interface StatItem {
  label: string;
  value: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface DashboardStatsProps {
  totalProjects: number;
  completedProjects: number;
  presentedProjects: number;
  conceptsCount: number;
}

export function DashboardStats({
  totalProjects,
  completedProjects,
  presentedProjects,
  conceptsCount,
}: DashboardStatsProps) {
  const stats: StatItem[] = [
    {
      label: "Projetos no Estúdio",
      value: String(totalProjects).padStart(2, "0"),
      detail: "Incluindo propostas demonstrativas",
      icon: FolderKanban,
    },
    {
      label: "Propostas Concluídas",
      value: String(completedProjects).padStart(2, "0"),
      detail: "Prontas para revisão interna",
      icon: CheckCircle2,
    },
    {
      label: "Apresentações Feitas",
      value: String(presentedProjects).padStart(2, "0"),
      detail: "Aprovadas para direção hoteleira",
      icon: Sparkles,
    },
    {
      label: "Conceitos Assinatura",
      value: String(conceptsCount).padStart(2, "0"),
      detail: "Coleções visuais disponíveis",
      icon: Layers,
    },
  ];

  return (
    <section aria-label="Estatísticas de projetos" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.label} className="p-5 transition-colors hover:border-[#C5A46D]/60">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#858585]">
                {stat.label}
              </p>
              <Icon className="h-4 w-4 text-[#C5A46D]" />
            </div>
            <p className="mt-4 font-serif text-4xl font-medium leading-none text-[#171717]">
              {stat.value}
            </p>
            <p className="mt-2 text-xs text-[#858585]">{stat.detail}</p>
          </Card>
        );
      })}
    </section>
  );
}
