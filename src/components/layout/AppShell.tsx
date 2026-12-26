"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { LuxoraAssistant } from "./LuxoraAssistant";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Render public landing & auth pages full-bleed without sidebar chrome
  if (pathname === "/landing" || pathname === "/entrar") {
    return (
      <div className="min-h-screen bg-[#171717] text-[#F6F3ED]">
        {children}
        {pathname === "/landing" && <LuxoraAssistant />}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F6F3ED]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#D8CBB8]/80 bg-[#F6F3ED]/95 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-sm border border-[#D8CBB8] bg-white p-2 text-[#171717]"
            aria-label="Abrir menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="text-center">
            <p className="font-serif text-base font-semibold tracking-[0.16em] text-[#171717]">
              LUXORA
            </p>
            <p className="text-[9px] uppercase tracking-[0.22em] text-[#C5A46D]">
              Hospitality AI
            </p>
          </div>
          <div className="w-9" aria-hidden="true" />
        </header>

        <main className="flex-1 px-5 py-7 sm:px-8 lg:px-12 lg:py-10">
          <div className="mx-auto max-w-[1320px]">{children}</div>
        </main>
      </div>
      <LuxoraAssistant />
    </div>
  );
}
