import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <div
      className={cn(
        "bg-white border border-[#D8CBB8]/70 rounded-sm shadow-[0_1px_2px_rgba(23,23,23,0.03)]",
        className
      )}
    >
      {children}
    </div>
  );
}

interface BadgeProps {
  children: ReactNode;
  className?: string;
}

export function Badge({ children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.08em]",
        className
      )}
    >
      {children}
    </span>
  );
}
