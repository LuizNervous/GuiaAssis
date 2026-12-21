"use client";

import Script from "next/script";
import { useState } from "react";
import { useConsent } from "@/contexts/ConsentContext";

export function ChatbotIAssis() {
  const { permiteTerceiros, aceitarTodos } = useConsent();
  const [injectPronto, setInjectPronto] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Tire suas dúvidas com o IAssis
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-ink-secondary sm:text-base">
            Nosso assistente virtual ajuda você a encontrar serviços, pontos
            turísticos e informações práticas sobre Assis Chateaubriand em
            segundos.
          </p>
          <ul className="space-y-2 pt-1 text-sm text-ink-muted">
            <li className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
              />
              <span>Onde encontrar farmácias, UBS e hospitais</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
              />
              <span>Sugestões de restaurantes, praças e lazer</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
              />
              <span>Fatos históricos e informações gerais da cidade</span>
            </li>
          </ul>
          <p className="text-xs text-ink-muted">
            Evite compartilhar senhas ou documentos pessoais no chat.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div
            id="chatbot"
            className="flex min-h-[340px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-page p-6 text-center"
          >
            {permiteTerceiros ? (
              <>
                <p className="text-sm font-medium text-ink">
                  O chat do IAssis abre automaticamente no canto da tela
                </p>
                <p className="mt-1 max-w-sm text-xs text-ink-muted">
                  Clique no ícone do assistente assim que o carregamento for
                  concluído para iniciar uma conversa.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-ink">
                  Assistente virtual IAssis desativado
                </p>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-ink-secondary">
                  O chat usa um serviço externo (Botpress) e só é carregado após
                  o seu consentimento de cookies opcionais.
                </p>
                <button
                  type="button"
                  onClick={aceitarTodos}
                  className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover"
                >
                  Ativar chat IAssis
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {permiteTerceiros && (
        <>
          <Script
            src="https://cdn.botpress.cloud/webchat/v3.6/inject.js"
            strategy="afterInteractive"
            onReady={() => setInjectPronto(true)}
          />
          {injectPronto && (
            <Script
              src="https://files.bpcontent.cloud/2026/05/26/01/20260526014518-SB2V4VCJ.js"
              strategy="afterInteractive"
            />
          )}
        </>
      )}
    </div>
  );
}
