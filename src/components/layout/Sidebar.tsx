"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Home,
  Sparkles,
  FolderKanban,
  Building2,
  Palette,
  Images,
  Presentation,
  Settings,
  Download,
  LogIn,
  LogOut,
  X,
} from "lucide-react";
import { SIDEBAR_NAV, type NavItem } from "@/data/navigation";
import { DEFAULT_PROFILE } from "@/data/demo-projects";
import { getSupabaseClient } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const ICONS: Record<NavItem["icon"], React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  "new-project": Sparkles,
  projects: FolderKanban,
  hotels: Building2,
  styles: Palette,
  gallery: Images,
  presentations: Presentation,
  settings: Settings,
};

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function Sidebar({ open = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    void supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserEmail(null);
  };

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const installedHandler = () => setInstallPrompt(null);

    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", installedHandler);
    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", installedHandler);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-screen w-[272px] shrink-0 flex-col bg-[#171717] text-[#F6F3ED] transition-transform duration-300 lg:sticky lg:top-0 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand mark */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
          <Link href="/" onClick={onClose} className="group block">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#C5A46D]/60 bg-[#C5A46D]/10 font-serif text-lg font-semibold text-[#C5A46D]">
                L
              </span>
              <div>
                <p className="font-serif text-lg font-semibold leading-none tracking-[0.14em] text-[#F6F3ED]">
                  LUXORA
                </p>
                <p className="mt-1 text-[9px] font-medium uppercase tracking-[0.24em] text-[#C5A46D]">
                  Hospitality AI
                </p>
              </div>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="rounded-sm p-1 text-[#858585] hover:text-white lg:hidden"
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6" aria-label="Navegação principal">
          <Link
            href="/landing"
            onClick={onClose}
            className="mb-5 flex w-full items-center justify-center gap-2 rounded-sm border border-[#C5A46D]/60 bg-[#C5A46D]/10 px-3 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#C5A46D] transition-colors hover:bg-[#C5A46D] hover:text-[#171717]"
          >
            <Home className="h-3.5 w-3.5 shrink-0" />
            Homepage
          </Link>

          <p className="mb-3 px-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[#858585]">
            Estúdio
          </p>
          <ul className="space-y-1">
            {SIDEBAR_NAV.map((item) => {
              const Icon = ICONS[item.icon];
              const active = isActive(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center justify-between rounded-sm px-3 py-2.5 text-[13px] transition-colors duration-150",
                      active
                        ? "bg-[#C5A46D]/15 text-[#F6F3ED] border-l-2 border-[#C5A46D] pl-[10px]"
                        : "text-[#D8CBB8]/80 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-[#C5A46D]" : "text-[#858585]"
                        )}
                      />
                      <span className="font-normal tracking-[0.01em]">{item.label}</span>
                    </span>
                    {item.badge && (
                      <span className="rounded-sm border border-[#C5A46D]/40 bg-[#C5A46D]/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#C5A46D]">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 rounded-sm border border-white/10 bg-white/[0.03] p-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#C5A46D]">
              Apresentação Comercial
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#D8CBB8]/75">
              Visualize a página pública de apresentação para hotéis e investidores.
            </p>
            <Link
              href="/landing"
              onClick={onClose}
              className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C5A46D] hover:underline"
            >
              Ver Landing Page →
            </Link>
          </div>
          {installPrompt && (
            <button
              type="button"
              onClick={handleInstall}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-sm border border-[#C5A46D]/60 bg-[#C5A46D]/15 px-3 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#C5A46D] transition-colors hover:bg-[#C5A46D] hover:text-[#171717] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Instalar Aplicação
            </button>
          )}
        </nav>

        {/* User Footer */}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-sm bg-white/[0.04] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#C5A46D]/50 bg-[#C5A46D]/15 font-serif text-sm font-semibold text-[#C5A46D]">
              {userEmail ? userEmail.slice(0, 2).toUpperCase() : DEFAULT_PROFILE.initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-[#F6F3ED]">
                {userEmail ? userEmail.split("@")[0] : DEFAULT_PROFILE.name}
              </p>
              <p className="truncate text-[11px] text-[#858585]">
                {userEmail ? userEmail : DEFAULT_PROFILE.hotelName}
              </p>
            </div>
            {userEmail ? (
              <button
                type="button"
                onClick={handleSignOut}
                title="Terminar sessão"
                aria-label="Terminar sessão"
                className="rounded-sm p-1.5 text-[#858585] hover:bg-white/10 hover:text-[#C5A46D] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            ) : (
              <Link
                href="/entrar"
                onClick={onClose}
                title="Iniciar sessão"
                aria-label="Iniciar sessão"
                className="rounded-sm p-1.5 text-[#858585] hover:bg-white/10 hover:text-[#C5A46D]"
              >
                <LogIn className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 px-1 text-[10px] uppercase tracking-[0.12em]">
            <span className="text-[#858585]">{DEFAULT_PROFILE.plan}</span>
            <ThemeToggle />
          </div>
        </div>
      </aside>
    </>
  );
}
