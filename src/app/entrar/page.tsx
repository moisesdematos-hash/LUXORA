"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, LogIn, UserPlus, ShieldCheck } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

export default function EntrarPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const supabase = getSupabaseClient();
    if (!supabase) {
      setError("Supabase não configurado neste ambiente.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (err) {
          setError(err.message);
          return;
        }
        toast("Sessão iniciada com sucesso.");
        router.push("/");
      } else {
        const { error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (err) {
          setError(err.message);
          return;
        }
        toast("Conta criada! Verifique o seu email se a confirmação estiver ativa.");
        setMode("login");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#171717] p-6 text-[#F6F3ED]">
      <div className="w-full max-w-md rounded-sm border border-[#C5A46D]/45 bg-[#1b1b1e] p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/landing"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#858585] hover:text-[#C5A46D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Landing Page
          </Link>
          <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#C5A46D]/60 bg-[#C5A46D]/10 font-serif text-base font-semibold text-[#C5A46D]">
            L
          </span>
        </div>

        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
          Acesso ao Estúdio
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-medium">
          {mode === "login" ? "Iniciar sessão" : "Criar conta LUXORA"}
        </h1>
        <p className="mt-1.5 text-xs text-[#858585]">
          Autenticação gerida pelo Supabase Auth.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="auth-email"
              className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D8CBB8]"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@empresa.com"
              className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#141416] px-3.5 py-2.5 text-sm text-[#F6F3ED] placeholder:text-[#858585] focus:border-[#C5A46D] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D8CBB8]"
            >
              Palavra-passe
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#141416] px-3.5 py-2.5 text-sm text-[#F6F3ED] placeholder:text-[#858585] focus:border-[#C5A46D] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-sm border border-red-800/60 bg-red-950/50 px-3 py-2 text-xs text-red-200">
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="champagne"
            size="lg"
            disabled={loading}
            className="w-full text-xs font-semibold uppercase tracking-[0.14em]"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : mode === "login" ? (
              <>
                <LogIn className="h-4 w-4" />
                Entrar no Estúdio
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Criar Conta
              </>
            )}
          </Button>
        </form>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#858585]">
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError(null);
            }}
            className="text-[#C5A46D] hover:underline cursor-pointer"
          >
            {mode === "login"
              ? "Ainda não tem conta? Criar conta"
              : "Já tem conta? Iniciar sessão"}
          </button>
          <Link href="/" className="hover:text-[#F6F3ED]">
            Modo piloto →
          </Link>
        </div>

        <p className="mt-4 flex items-center gap-1.5 text-[10px] text-[#858585]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#C5A46D]" />
          Também pode continuar sem login durante a fase de demonstração.
        </p>
      </div>
    </div>
  );
}
