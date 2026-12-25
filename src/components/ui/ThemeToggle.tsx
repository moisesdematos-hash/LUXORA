"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? "Mudar para tema claro" : "Mudar para tema escuro"}
      aria-label={isDark ? "Mudar para tema claro" : "Mudar para tema escuro"}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-sm border border-[#C5A46D]/45 bg-[#C5A46D]/10 text-[#C5A46D] transition-colors hover:bg-[#C5A46D] hover:text-[#171717] cursor-pointer",
        compact ? "h-9 w-9 p-0" : "px-3 py-2 text-[11px] font-medium uppercase tracking-[0.12em]",
        className
      )}
    >
      {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
      {!compact && <span>{isDark ? "Claro" : "Escuro"}</span>}
    </button>
  );
}
