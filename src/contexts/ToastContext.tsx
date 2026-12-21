"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type TipoToast = "sucesso" | "erro" | "info";

interface ToastItem {
  id: number;
  mensagem: string;
  tipo: TipoToast;
  duracaoMs: number;
  saindo: boolean;
}

interface ToastContextValue {
  mostrarAlerta: (
    mensagem: string,
    tipo?: TipoToast,
    duracaoMs?: number,
  ) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

function ToastCard({
  toast,
  aoIniciarSaida,
}: {
  toast: ToastItem;
  aoIniciarSaida: (id: number) => void;
}) {
  const restanteRef = useRef(toast.duracaoMs);
  const inicioRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const iniciarTimer = useCallback(() => {
    if (toast.saindo) return;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    inicioRef.current = Date.now();
    timerRef.current = window.setTimeout(
      () => aoIniciarSaida(toast.id),
      Math.max(250, restanteRef.current),
    );
  }, [aoIniciarSaida, toast.id, toast.saindo]);

  const pausarTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
      const decorrido = Date.now() - inicioRef.current;
      restanteRef.current = Math.max(400, restanteRef.current - decorrido);
    }
  }, []);

  useEffect(() => {
    iniciarTimer();
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [iniciarTimer]);

  const estilos =
    toast.tipo === "sucesso"
      ? "border-[var(--success)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
      : toast.tipo === "erro"
        ? "border-[var(--danger)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
        : "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--text-primary)]";

  const indicador =
    toast.tipo === "sucesso"
      ? "bg-[var(--success)]"
      : toast.tipo === "erro"
        ? "bg-[var(--danger)]"
        : "bg-[var(--accent)]";

  return (
    <div
      role="status"
      onMouseEnter={pausarTimer}
      onMouseLeave={iniciarTimer}
      onFocus={pausarTimer}
      onBlur={iniciarTimer}
      className={`pointer-events-auto flex items-start gap-3 rounded-xl border-l-4 px-4 py-3 text-sm font-medium shadow-lg ring-1 ring-[var(--border)] ${
        toast.saindo ? "toast-exit" : "toast-enter"
      } ${estilos}`}
    >
      <span
        aria-hidden="true"
        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${indicador}`}
      />
      <p className="flex-1 leading-snug">{toast.mensagem}</p>
      <button
        type="button"
        onClick={() => aoIniciarSaida(toast.id)}
        aria-label="Fechar aviso"
        className="shrink-0 rounded-md px-1.5 py-0.5 text-xs text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
      >
        ✕
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const iniciarSaida = useCallback((id: number) => {
    setToasts((atual) =>
      atual.map((item) => (item.id === id ? { ...item, saindo: true } : item)),
    );
    window.setTimeout(() => {
      setToasts((atual) => atual.filter((item) => item.id !== id));
    }, 200);
  }, []);

  const mostrarAlerta = useCallback(
    (mensagem: string, tipo: TipoToast = "info", duracaoMs = 4000) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((atual) => [
        ...atual,
        { id, mensagem, tipo, duracaoMs, saindo: false },
      ]);
    },
    [],
  );

  const valor = useMemo(() => ({ mostrarAlerta }), [mostrarAlerta]);

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-20 left-1/2 z-[1200] flex w-[min(92vw,24rem)] -translate-x-1/2 flex-col gap-2.5 sm:top-20 sm:right-5 sm:bottom-auto sm:left-auto sm:translate-x-0"
      >
        {toasts.map((toast) => (
          <ToastCard
            key={toast.id}
            toast={toast}
            aoIniciarSaida={iniciarSaida}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const contexto = useContext(ToastContext);
  if (!contexto) {
    throw new Error("useToast precisa ser usado dentro de ToastProvider.");
  }
  return contexto;
}
