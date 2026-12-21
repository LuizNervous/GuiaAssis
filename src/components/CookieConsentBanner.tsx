"use client";

import Link from "next/link";
import { useConsent } from "@/contexts/ConsentContext";

export function CookieConsentBanner() {
  const {
    decidido,
    preferencia,
    bannerAberto,
    aceitarTodos,
    aceitarApenasEssenciais,
    fecharBanner,
  } = useConsent();

  if (!bannerAberto) return null;

  return (
    <aside
      role="region"
      aria-label="Preferências de cookies e privacidade"
      className="notice-fade-in fixed right-3 bottom-[76px] left-3 z-[950] mx-auto max-w-4xl rounded-2xl border border-line-strong bg-surface p-4 text-ink shadow-[var(--shadow-md)] sm:right-6 sm:left-6 sm:p-5 md:bottom-5"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-ink">
              Sua privacidade no Guia Assis
            </h2>
            {decidido && (
              <button
                type="button"
                onClick={fecharBanner}
                aria-label="Fechar preferências de cookies"
                className="rounded-lg px-2 py-1 text-xs font-semibold text-ink-muted hover:bg-subtle hover:text-ink"
              >
                Fechar
              </button>
            )}
          </div>
          <p className="leading-relaxed text-ink-secondary">
            Usamos cookies essenciais para manter sua sessão e preferências de
            acessibilidade. Recursos opcionais de terceiros (
            <strong className="font-semibold text-ink">Google Tradutor</strong>{" "}
            e{" "}
            <strong className="font-semibold text-ink">Chatbot IAssis</strong>)
            só são carregados se você aceitar.{" "}
            <Link
              href="/politicas-termos?doc=privacidade"
              className="font-semibold text-accent underline-offset-2 hover:underline"
            >
              Saiba mais na Política de Privacidade
            </Link>
            .
          </p>
          {decidido && (
            <p className="text-xs text-ink-muted">
              Preferência atual:{" "}
              <strong className="text-ink">
                {preferencia === "todos"
                  ? "Todos os recursos aceitos"
                  : "Apenas essenciais"}
              </strong>
              .
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={aceitarApenasEssenciais}
            className="min-h-[44px] rounded-xl border border-line-strong bg-page px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-subtle"
          >
            Apenas essenciais
          </button>
          <button
            type="button"
            onClick={aceitarTodos}
            className="min-h-[44px] rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover"
          >
            Aceitar todos
          </button>
        </div>
      </div>
    </aside>
  );
}
