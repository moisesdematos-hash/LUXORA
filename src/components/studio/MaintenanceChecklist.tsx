"use client";

import { useState } from "react";
import { CalendarCheck2, CheckSquare, Square } from "lucide-react";
import { getMaintenancePlanForRoom } from "@/data/maintenance";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface MaintenanceChecklistProps {
  roomType: string;
}

const FREQ_COLOR: Record<string, string> = {
  Semanal: "bg-[#C5A46D]/15 text-[#8A6D3B] border-[#C5A46D]/40",
  Mensal: "bg-[#D8CBB8]/40 text-[#5C4E3C] border-[#D8CBB8]",
  Semestral: "bg-[#F6F3ED] text-[#5C5347] border-[#D8CBB8]",
  Segurança: "bg-[#171717] text-[#C5A46D] border-[#171717]",
};

export function MaintenanceChecklist({ roomType }: MaintenanceChecklistProps) {
  const tasks = getMaintenancePlanForRoom(roomType);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggle = (id: string) =>
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4 border-b border-[#D8CBB8]/60 pb-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
            Regras Offline · {roomType}
          </p>
          <h2 className="mt-1 font-serif text-2xl font-medium text-[#171717]">
            Manutenção &amp; Segurança
          </h2>
        </div>
        <CalendarCheck2 className="h-4 w-4 text-[#C5A46D]" />
      </div>

      <ul className="mt-4 space-y-2.5">
        {tasks.map((task) => {
          const isDone = Boolean(checked[task.id]);
          return (
            <li key={task.id}>
              <button
                type="button"
                onClick={() => toggle(task.id)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-sm border p-3.5 text-left transition-colors cursor-pointer",
                  isDone
                    ? "border-[#C5A46D]/50 bg-[#C5A46D]/10"
                    : "border-[#D8CBB8]/70 bg-[#F6F3ED]/45 hover:border-[#C5A46D]"
                )}
              >
                {isDone ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#858585]" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p
                      className={cn(
                        "text-xs font-semibold text-[#171717]",
                        isDone && "line-through opacity-65"
                      )}
                    >
                      {task.title}
                    </p>
                    <span
                      className={cn(
                        "rounded-sm border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em]",
                        FREQ_COLOR[task.frequency]
                      )}
                    >
                      {task.frequency}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#858585]">
                    {task.detail}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
