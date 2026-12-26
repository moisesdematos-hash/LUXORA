"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, X, Send, Loader2, Bot } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider?: string;
}

const STARTERS = [
  "Como criar um novo projeto?",
  "Que estilo recomendas para um resort?",
  "Como renovar piscina e jardim?",
  "Como exportar dossiê em PDF?",
];

const IDLE_BEFORE_ROAM_MS = 2 * 60 * 1000; // 2 minutes

export function LuxoraAssistant() {
  const [open, setOpen] = useState(false);
  const [isRoaming, setIsRoaming] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Olá! Sou o **Assistente LUXORA AI**. Conheço toda a plataforma e posso ajudar-te com projetos, estilos, iluminação, mobiliário, exteriores, piscinas e apresentações PDF. Em que posso ajudar?",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  // After 2 minutes idle with chat closed, slowly curl into a circle and roam page edges
  useEffect(() => {
    if (open) {
      setIsRoaming(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setIsRoaming(true);
    }, IDLE_BEFORE_ROAM_MS);
    return () => window.clearTimeout(timer);
  }, [open, messages.length]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as { reply?: string; provider?: string };
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content:
              data.reply || "Não foi possível obter resposta neste momento.",
            provider: data.provider,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content:
              "Ocorreu um erro temporário ao contactar o assistente. Tenta novamente.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            "Sem ligação ao servidor neste momento. Verifica a tua ligação e tenta novamente.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="print:hidden">
      {/* Floating launcher button — curls into a roaming circle after 2 min idle */}
      {!open && (
        <button
          type="button"
          onClick={() => {
            setIsRoaming(false);
            setOpen(true);
          }}
          aria-label="Abrir Assistente LUXORA AI"
          title={
            isRoaming
              ? "Clique para abrir o Assistente LUXORA AI"
              : "Assistente LUXORA AI"
          }
          className={cn(
            "fixed bottom-5 right-5 z-50 inline-flex items-center justify-center rounded-full border border-[#C5A46D]/75 bg-[#171717] text-xs font-semibold uppercase tracking-[0.12em] text-[#C5A46D] shadow-2xl cursor-pointer hover:bg-[#C5A46D] hover:text-[#171717]",
            "transition-[width,height,padding,border-radius,box-shadow,background-color] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
            isRoaming
              ? "h-11 w-11 p-0 animate-luxora-roam ring-2 ring-[#C5A46D]/30"
              : "h-11 gap-2.5 px-4"
          )}
        >
          <Sparkles
            className={cn(
              "shrink-0 transition-transform duration-[1400ms]",
              isRoaming ? "h-4 w-4" : "h-4 w-4"
            )}
          />
          {!isRoaming && (
            <span className="hidden whitespace-nowrap sm:inline">
              Assistente IA
            </span>
          )}
        </button>
      )}

      {/* Slide-up chat drawer */}
      {open && (
        <div
          role="dialog"
          aria-label="Assistente LUXORA AI"
          className="animate-luxora-in fixed bottom-5 right-5 z-50 flex h-[540px] w-[min(390px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-sm border border-[#C5A46D]/50 bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#171717] px-4 py-3.5 text-[#F6F3ED]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#C5A46D]/60 bg-[#C5A46D]/15 text-[#C5A46D]">
                <Bot className="h-4 w-4" />
              </span>
              <div>
                <p className="font-serif text-base font-medium leading-none">
                  Assistente LUXORA AI
                </p>
                <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-[#C5A46D]">
                  Especialista da Plataforma &amp; Design
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar assistente"
              className="rounded-sm p-1 text-[#858585] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-[#F6F3ED]/60 p-4"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex flex-col",
                  msg.role === "user" ? "items-end" : "items-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[88%] whitespace-pre-wrap rounded-sm px-3.5 py-2.5 text-xs leading-relaxed shadow-sm",
                    msg.role === "user"
                      ? "bg-[#171717] text-[#F6F3ED]"
                      : "border border-[#D8CBB8]/80 bg-white text-[#171717]"
                  )}
                >
                  {msg.content.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
                    part.startsWith("**") && part.endsWith("**") ? (
                      <strong key={idx} className="font-semibold">
                        {part.slice(2, -2)}
                      </strong>
                    ) : (
                      <span key={idx}>{part}</span>
                    )
                  )}
                </div>
                {msg.provider && msg.role === "assistant" && (
                  <span className="mt-1 px-1 text-[9px] uppercase tracking-[0.14em] text-[#858585]">
                    via {msg.provider}
                  </span>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 rounded-sm border border-[#D8CBB8]/80 bg-white px-3.5 py-2.5 text-xs text-[#858585] w-fit">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#C5A46D]" />
                A pensar...
              </div>
            )}

            {messages.length === 1 && !loading && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {STARTERS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void sendMessage(s)}
                    className="rounded-sm border border-[#D8CBB8] bg-white px-2.5 py-1.5 text-left text-[11px] text-[#5C5347] transition-colors hover:border-[#C5A46D] hover:text-[#171717] cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[#D8CBB8]/70 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunta sobre a plataforma ou decoração..."
              className="flex-1 rounded-sm border border-[#D8CBB8] bg-[#F6F3ED]/60 px-3 py-2 text-xs text-[#171717] placeholder:text-[#858585] focus:border-[#C5A46D] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Enviar mensagem"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#171717] text-[#C5A46D] transition-colors hover:bg-[#C5A46D] hover:text-[#171717] disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
