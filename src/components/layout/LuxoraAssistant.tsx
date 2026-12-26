"use client";

import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  X,
  Send,
  Loader2,
  Bot,
  Trash2,
  Copy,
  Check,
  Download,
  Maximize2,
  Minimize2,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider?: string;
}

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Olá! Sou o **Assistente LUXORA AI** com **memória persistente**. Conheço toda a plataforma e tenho poderes de consultoria em **Iluminação (K)**, **Orçamentos**, **Eficiência Energética**, **Normas & Segurança**, **Manutenção Preditiva** e **Curadoria Sensorial**. Em que posso ajudar?",
};

const STARTERS = [
  "Que estilo recomendas para um resort?",
  "Sugere iluminação (K) para sala e piscina.",
  "Cria um plano de manutenção para piscina e jardim.",
  "Faz uma estimativa de orçamento e poupança energética.",
  "Que normas de segurança devo verificar numa piscina?",
  "Como exportar dossiê em PDF?",
];

const CHAT_STORAGE_KEY = "luxora_assistant_history_v1";
const IDLE_BEFORE_ROAM_MS = 2 * 60 * 1000; // 2 minutes

export function LuxoraAssistant() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [isRoaming, setIsRoaming] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [hydrated, setHydrated] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  // Restore persistent memory on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CHAT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Message[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist conversation memory whenever messages change
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        CHAT_STORAGE_KEY,
        JSON.stringify(messages.slice(-40))
      );
    } catch {
      // ignore storage errors
    }
  }, [messages, hydrated]);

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

  const sendMessage = async (text: string, baseHistory?: Message[]) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const historySource = baseHistory ?? messages;
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...historySource, userMsg];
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

  const handleClearChat = () => {
    setMessages([WELCOME_MESSAGE]);
    setInput("");
    try {
      window.localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleDeleteMessage = (id: string) => {
    setMessages((prev) => {
      const next = prev.filter((m) => m.id !== id);
      return next.length > 0 ? next : [WELCOME_MESSAGE];
    });
  };

  const handleCopyMessage = async (msg: Message) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleRegenerateLast = () => {
    if (loading) return;
    const lastUserIndex = [...messages]
      .map((m) => m.role)
      .lastIndexOf("user");
    if (lastUserIndex === -1) return;
    const lastUserText = messages[lastUserIndex].content;
    const beforeLastUser = messages.slice(0, lastUserIndex);
    void sendMessage(lastUserText, beforeLastUser);
  };

  const handleExportChat = () => {
    const content = messages
      .map(
        (m) =>
          `[${m.role === "user" ? "Utilizador" : "Assistente LUXORA AI"}]\n${m.content}`
      )
      .join("\n\n---\n\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `luxora-assistente-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const hasConversation = messages.length > 1;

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
          <Sparkles className="h-4 w-4 shrink-0" />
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
          className={cn(
            "animate-luxora-in fixed bottom-5 right-5 z-50 flex flex-col overflow-hidden rounded-sm border border-[#C5A46D]/50 bg-white shadow-2xl transition-all duration-200",
            expanded
              ? "h-[min(680px,calc(100vh-3rem))] w-[min(560px,calc(100vw-2.5rem))]"
              : "h-[540px] w-[min(395px,calc(100vw-2.5rem))]"
          )}
        >
          {/* Header with Toolbar Actions */}
          <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#171717] px-4 py-3 text-[#F6F3ED]">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[#C5A46D]/60 bg-[#C5A46D]/15 text-[#C5A46D]">
                <Bot className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-serif text-base font-medium leading-none">
                  Assistente LUXORA AI
                </p>
                <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-[#C5A46D]">
                  Memória Persistente · Groq &amp; Gemini
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-0.5">
              {hasConversation && (
                <>
                  <button
                    type="button"
                    onClick={handleExportChat}
                    title="Exportar conversa (.txt)"
                    aria-label="Exportar conversa"
                    className="rounded-sm p-1.5 text-[#858585] transition-colors hover:bg-white/10 hover:text-[#C5A46D] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleClearChat}
                    title="Limpar conversa"
                    aria-label="Limpar conversa"
                    className="rounded-sm p-1.5 text-[#858585] transition-colors hover:bg-white/10 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                title={expanded ? "Reduzir janela" : "Expandir janela"}
                aria-label={expanded ? "Reduzir janela" : "Expandir janela"}
                className="hidden rounded-sm p-1.5 text-[#858585] transition-colors hover:bg-white/10 hover:text-white sm:inline-flex cursor-pointer"
              >
                {expanded ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Fechar assistente"
                aria-label="Fechar assistente"
                className="rounded-sm p-1.5 text-[#858585] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-[#F6F3ED]/60 p-4"
          >
            {messages.map((msg, idx) => {
              const isLast = idx === messages.length - 1;
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "group flex flex-col",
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
                    {msg.content.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
                      part.startsWith("**") && part.endsWith("**") ? (
                        <strong key={i} className="font-semibold">
                          {part.slice(2, -2)}
                        </strong>
                      ) : (
                        <span key={i}>{part}</span>
                      )
                    )}
                  </div>

                  {/* Subtle message action row */}
                  <div className="mt-1 flex items-center gap-2 px-1">
                    {msg.provider && msg.role === "assistant" && (
                      <span className="text-[9px] uppercase tracking-[0.14em] text-[#858585]">
                        via {msg.provider}
                      </span>
                    )}

                    <div className="flex items-center gap-1 opacity-75 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => void handleCopyMessage(msg)}
                        title="Copiar mensagem"
                        aria-label="Copiar mensagem"
                        className="rounded p-0.5 text-[#858585] hover:text-[#C5A46D] cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <Check className="h-3 w-3 text-[#8A6D3B]" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>

                      {isLast && msg.role === "assistant" && hasConversation && (
                        <button
                          type="button"
                          onClick={handleRegenerateLast}
                          title="Gerar nova resposta"
                          aria-label="Gerar nova resposta"
                          className="rounded p-0.5 text-[#858585] hover:text-[#C5A46D] cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" />
                        </button>
                      )}

                      {msg.id !== "welcome" && (
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(msg.id)}
                          title="Apagar mensagem"
                          aria-label="Apagar mensagem"
                          className="rounded p-0.5 text-[#858585] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex w-fit items-center gap-2 rounded-sm border border-[#D8CBB8]/80 bg-white px-3.5 py-2.5 text-xs text-[#858585]">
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
            {input && (
              <button
                type="button"
                onClick={() => setInput("")}
                title="Limpar texto"
                aria-label="Limpar texto"
                className="rounded-sm p-1.5 text-[#858585] hover:text-[#171717] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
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
