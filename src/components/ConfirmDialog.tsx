"use client";

import { useEffect, useRef } from "react";

interface ConfirmDialogProps {
  aberto: boolean;
  titulo: string;
  descricao?: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  perigoso?: boolean;
  carregando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

/** Diálogo de confirmação acessível (usa <dialog> nativo: foco preso e Esc). */
export function ConfirmDialog({
  aberto,
  titulo,
  descricao,
  textoConfirmar = "Confirmar",
  textoCancelar = "Cancelar",
  perigoso = false,
  carregando = false,
  onConfirmar,
  onCancelar,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (aberto && !dialogo.open) dialogo.showModal();
    if (!aberto && dialogo.open) dialogo.close();
  }, [aberto]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-titulo"
      aria-describedby={descricao ? "confirm-descricao" : undefined}
      onCancel={(e) => {
        e.preventDefault();
        if (!carregando) onCancelar();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !carregando) onCancelar();
      }}
      className="confirm-dialog m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-surface p-0 text-ink shadow-[var(--shadow-md)]"
    >
      <div className="space-y-2 p-6">
        <h2 id="confirm-titulo" className="font-display text-lg font-bold">
          {titulo}
        </h2>
        {descricao && (
          <p
            id="confirm-descricao"
            className="text-sm leading-relaxed text-ink-secondary"
          >
            {descricao}
          </p>
        )}
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-line p-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          autoFocus
          disabled={carregando}
          onClick={onCancelar}
          className="min-h-[44px] rounded-xl border border-line bg-surface px-5 py-2 text-sm font-semibold text-ink hover:bg-subtle disabled:opacity-60"
        >
          {textoCancelar}
        </button>
        <button
          type="button"
          disabled={carregando}
          onClick={onConfirmar}
          className={`min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-60 ${
            perigoso
              ? "bg-danger text-danger-contrast hover:opacity-90"
              : "bg-accent text-accent-contrast hover:bg-accent-hover"
          }`}
        >
          {carregando ? "Aguarde…" : textoConfirmar}
        </button>
      </div>
    </dialog>
  );
}
