import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/types";
import { getConceptById } from "@/data/concepts";
import { formatDatePT, STATUS_META, cn } from "@/lib/utils";
import { Card, Badge } from "@/components/ui/Card";

interface RecentProjectsGridProps {
  projects: Project[];
}

export function RecentProjectsGrid({ projects }: RecentProjectsGridProps) {
  return (
    <section aria-label="Projetos recentes" className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C5A46D]">
            Portfólio Recente
          </p>
          <h2 className="mt-1 font-serif text-2xl font-medium text-[#171717] sm:text-3xl">
            Projetos em destaque
          </h2>
        </div>
        <Link
          href="/projetos"
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#171717] underline-offset-4 transition-colors hover:text-[#C5A46D] hover:underline"
        >
          Ver biblioteca
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {projects.map((project) => {
          const concept = getConceptById(project.conceptId);
          const statusMeta = STATUS_META[project.status];

          return (
            <Link key={project.id} href={`/projetos/${project.id}`} className="group block">
              <Card className="overflow-hidden transition-all duration-200 hover:border-[#C5A46D]/70 hover:shadow-[0_8px_24px_rgba(23,23,23,0.06)]">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#D8CBB8]/30">
                  <img
                    src={project.proposedImage}
                    alt={`${project.name} — ${concept.name}`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute left-3.5 top-3.5">
                    <Badge className={cn("backdrop-blur-sm", statusMeta.className)}>
                      {statusMeta.label}
                    </Badge>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#C5A46D]">
                        {concept.name}
                      </p>
                      <h3 className="mt-1 truncate font-serif text-xl font-medium text-[#171717] transition-colors group-hover:text-[#8A6D3B]">
                        {project.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#858585]">
                        {project.hotelName} · {project.category}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-[#858585]">
                      {formatDatePT(project.updatedAt)}
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
