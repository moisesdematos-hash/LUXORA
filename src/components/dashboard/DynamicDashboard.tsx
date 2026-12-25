"use client";

import { useEffect, useState } from "react";
import type { Project } from "@/lib/types";
import { DESIGN_CONCEPTS } from "@/data/concepts";
import { DEFAULT_PROFILE, DEMO_PROJECTS } from "@/data/demo-projects";
import { loadProjects, syncProjectsFromCloud } from "@/lib/storage";
import { Card } from "@/components/ui/Card";
import { QuickStartBanner } from "./QuickStartBanner";
import { DashboardStats } from "./DashboardStats";
import { RecentProjectsGrid } from "./RecentProjectsGrid";
import { InspirationStrip } from "./InspirationStrip";

export function DynamicDashboard() {
  const [projects, setProjects] = useState<Project[]>(DEMO_PROJECTS);

  useEffect(() => {
    setProjects(loadProjects());
    void syncProjectsFromCloud().then((remote) => setProjects(remote));
  }, []);

  const completedCount = projects.filter((p) => p.status === "concluido").length;
  const presentedCount = projects.filter((p) => p.status === "apresentado").length;
  const total = Math.max(projects.length, 1);

  return (
    <div className="animate-luxora-in space-y-10">
      {/* Subtle welcome strip */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C5A46D]">
            Bem-vinda de volta
          </p>
          <p className="mt-1 font-serif text-2xl font-medium text-[#171717]">
            {DEFAULT_PROFILE.name} ·{" "}
            <span className="text-[#858585]">{DEFAULT_PROFILE.hotelName}</span>
          </p>
        </div>
        <p className="text-xs text-[#858585]">
          Dados sincronizados localmente ({projects.length} projetos)
        </p>
      </div>

      <QuickStartBanner />

      <DashboardStats
        totalProjects={projects.length}
        completedProjects={completedCount}
        presentedProjects={presentedCount}
        conceptsCount={DESIGN_CONCEPTS.length}
      />

      {/* Editorial Concept Distribution */}
      <Card className="p-6">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#D8CBB8]/60 pb-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
              Análise do Portfólio
            </p>
            <h2 className="mt-1 font-serif text-2xl font-medium text-[#171717]">
              Distribuição por conceito
            </h2>
          </div>
          <p className="text-xs text-[#858585]">
            Baseado nos projetos ativos do estúdio
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DESIGN_CONCEPTS.map((concept) => {
            const count = projects.filter((p) => p.conceptId === concept.id).length;
            const pct = Math.round((count / total) * 100);

            return (
              <div key={concept.id} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#171717]">{concept.name}</span>
                  <span className="text-[#858585]">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F6F3ED]">
                  <div
                    className="h-full bg-[#C5A46D] transition-all duration-700"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <RecentProjectsGrid projects={projects.slice(0, 4)} />

      <InspirationStrip />
    </div>
  );
}
