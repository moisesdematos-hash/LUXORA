"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const NAV_LINKS = [
  { href: "#transformacao", label: "Antes & Depois" },
  { href: "#como-funciona", label: "Como Funciona" },
  { href: "#conceitos", label: "Conceitos" },
  { href: "#plataforma", label: "Plataforma" },
  { href: "#planos", label: "Planos" },
  { href: "#faq", label: "FAQ" },
];

export function LandingNav() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#171717]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between px-6 py-4 sm:px-10">
        <Link href="/landing" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#C5A46D]/70 bg-[#C5A46D]/10 font-serif text-lg font-semibold text-[#C5A46D]">
            L
          </span>
          <div>
            <p className="font-serif text-lg font-semibold leading-none tracking-[0.16em] text-[#F6F3ED]">
              LUXORA
            </p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.26em] text-[#C5A46D]">
              Hospitality AI
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-[11px] font-medium uppercase tracking-[0.14em] text-[#D8CBB8]/80 lg:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-[#C5A46D]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <ThemeToggle compact />
          <Link
            href="/"
            className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#D8CBB8] transition-colors hover:text-[#C5A46D]"
          >
            Abrir Estúdio
          </Link>
          <Link
            href="/novo-projeto"
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#C5A46D] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#171717] transition-colors hover:bg-[#B8955C]"
          >
            Começar Agora
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="rounded-sm border border-white/20 p-2 text-[#F6F3ED] lg:hidden cursor-pointer"
          aria-label="Abrir navegação"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-white/10 bg-[#171717] px-6 py-5 lg:hidden">
          <nav className="flex flex-col gap-3 text-xs uppercase tracking-[0.14em] text-[#D8CBB8]">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="py-1.5 hover:text-[#C5A46D]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-5 flex flex-col gap-2.5 border-t border-white/10 pt-4">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="rounded-sm border border-white/20 px-4 py-2.5 text-center text-xs uppercase tracking-[0.14em] text-[#F6F3ED]"
            >
              Abrir Estúdio
            </Link>
            <Link
              href="/novo-projeto"
              onClick={() => setMenuOpen(false)}
              className="rounded-sm bg-[#C5A46D] px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-[0.14em] text-[#171717]"
            >
              Começar Agora
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
