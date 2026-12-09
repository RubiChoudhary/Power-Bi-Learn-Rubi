"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

export type ToastVariant = "error" | "warning" | "success" | "info";

export interface ToastItem {
  id: string;
  title?: string;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  notify: (opts: {
    message: string;
    title?: string;
    variant?: ToastVariant;
    durationMs?: number;
  }) => void;
  error: (message: string, title?: string) => void;
  warning: (message: string, title?: string) => void;
  success: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const VARIANT_STYLES: Record<
  ToastVariant,
  { container: string; badge: string; label: string }
> = {
  error: {
    container: "border-rose-200 bg-rose-50/95 text-rose-950",
    badge: "bg-rose-600 text-white",
    label: "Error",
  },
  warning: {
    container: "border-amber-200 bg-amber-50/95 text-amber-950",
    badge: "bg-amber-500 text-white",
    label: "Warning",
  },
  success: {
    container: "border-emerald-200 bg-emerald-50/95 text-emerald-950",
    badge: "bg-emerald-600 text-white",
    label: "Success",
  },
  info: {
    container: "border-sky-200 bg-sky-50/95 text-sky-950",
    badge: "bg-sky-600 text-white",
    label: "Notice",
  },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    ({
      message,
      title,
      variant = "info",
      durationMs = 6000,
    }: {
      message: string;
      title?: string;
      variant?: ToastVariant;
      durationMs?: number;
    }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => {
        const deduped = prev.filter((t) => t.message !== message);
        return [...deduped.slice(-3), { id, title, message, variant }];
      });

      if (durationMs > 0) {
        setTimeout(() => {
          dismiss(id);
        }, durationMs);
      }
    },
    [dismiss]
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      notify,
      error: (message, title) =>
        notify({ message, title: title ?? "Request Failed", variant: "error" }),
      warning: (message, title) =>
        notify({ message, title: title ?? "Warning", variant: "warning" }),
      success: (message, title) =>
        notify({ message, title: title ?? "Success", variant: "success" }),
      info: (message, title) =>
        notify({ message, title: title ?? "Notice", variant: "info" }),
      dismiss,
    }),
    [notify, dismiss]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
        >
          {toasts.map((t) => {
            const style = VARIANT_STYLES[t.variant];
            return (
              <div
                key={t.id}
                role="alert"
                className={`pointer-events-auto rounded-2xl border p-4 shadow-lg backdrop-blur-sm transition-all ${style.container}`}
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${style.badge}`}
                    >
                      {style.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => dismiss(t.id)}
                      aria-label="Dismiss notification"
                      className="shrink-0 rounded-lg px-1.5 py-0.5 text-xs font-bold opacity-60 hover:opacity-100"
                    >
                      ×
                    </button>
                  </div>
                  <div className="min-w-0">
                    {t.title && (
                      <p className="text-xs font-bold leading-snug">
                        {t.title}
                      </p>
                    )}
                    <p className="text-xs leading-relaxed opacity-90 mt-0.5 break-words">
                      {t.message}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
