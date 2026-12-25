"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { Check, Info, X } from "lucide-react";

type ToastKind = "success" | "info";

interface ToastItem {
  id: string;
  message: string;
  kind: ToastKind;
}

interface ToastContextValue {
  toast: (message: string, kind?: ToastKind) => void;
}

const ToastContext = createContext<ToastContextValue>({
  toast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback((message: string, kind: ToastKind = "success") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setItems((prev) => [...prev.slice(-3), { id, message, kind }]);
    window.setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-[60] flex max-w-sm flex-col gap-2.5 print:hidden"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="animate-luxora-in pointer-events-auto flex items-start gap-3 rounded-sm border border-[#C5A46D]/60 bg-[#171717] px-4 py-3 text-xs text-[#F6F3ED] shadow-xl"
          >
            {item.kind === "success" ? (
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" />
            )}
            <p className="flex-1 leading-relaxed">{item.message}</p>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              className="text-[#858585] hover:text-white cursor-pointer"
              aria-label="Fechar notificação"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
