"use client";

import { useEffect, useState } from "react";
import type { AdminVerificado } from "@/lib/adminApi";

export interface DadosReconfirmacao {
  senhaAdmin?: string;
  emailConfirmacao?: string;
  confirmacao?: string;
}

interface ModalReconfirmacaoAdminProps {
  aberto: boolean;
  titulo: string;
  descricao: string;
  textoBotao: string;
  perigoso?: boolean;
  exigirPalavraExcluir?: boolean;
  adminInfo: AdminVerificado;
  processando: boolean;
  aoCancelar: () => void;
  aoConfirmar: (dados: DadosReconfirmacao) => Promise<void> | void;
}

export function ModalReconfirmacaoAdmin({
  aberto,
  titulo,
  descricao,
  textoBotao,
  perigoso = false,
  exigirPalavraExcluir = false,
  adminInfo,
  processando,
  aoCancelar,
  aoConfirmar,
}: ModalReconfirmacaoAdminProps) {
  const [senhaAdmin, setSenhaAdmin] = useState("");
  const [emailConfirmacao, setEmailConfirmacao] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erroLocal, setErroLocal] = useState("");

  // Limpa credenciais da memória sempre que o modal fecha/abre
  const [abertoAnterior, setAbertoAnterior] = useState(aberto);
  if (aberto !== abertoAnterior) {
    setAbertoAnterior(aberto);
    if (!aberto) {
      setSenhaAdmin("");
      setEmailConfirmacao("");
      setConfirmacao("");
      setErroLocal("");
    }
  }

  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !processando) aoCancelar();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto, aoCancelar, processando]);

  if (!aberto) return null;

  function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    setErroLocal("");

    if (exigirPalavraExcluir && confirmacao.trim() !== "EXCLUIR") {
      setErroLocal('Digite exatamente "EXCLUIR" em maiúsculas.');
      return;
    }

    if (adminInfo.tem_senha) {
      if (!senhaAdmin) {
        setErroLocal("Digite sua senha de administrador para continuar.");
        return;
      }
      void aoConfirmar({
        senhaAdmin,
        ...(exigirPalavraExcluir ? { confirmacao: confirmacao.trim() } : {}),
      });
    } else {
      const limpo = emailConfirmacao.trim().toLowerCase();
      if (!limpo || limpo !== adminInfo.email.toLowerCase()) {
        setErroLocal("O e-mail digitado não confere com a sua conta de admin.");
        return;
      }
      void aoConfirmar({
        emailConfirmacao: limpo,
        ...(exigirPalavraExcluir ? { confirmacao: confirmacao.trim() } : {}),
      });
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-reauth-titulo"
      className="fixed inset-0 z-[1250] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={() => {
        if (!processando) aoCancelar();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="anim-card-in w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                perigoso
                  ? "bg-[var(--danger-soft)] text-[var(--danger)]"
                  : "bg-accent-soft text-accent"
              }`}
            >
              Confirmação de segurança
            </span>
            <h2
              id="modal-reauth-titulo"
              className="mt-2 font-display text-lg font-bold text-ink"
            >
              {titulo}
            </h2>
          </div>
          <button
            type="button"
            disabled={processando}
            onClick={aoCancelar}
            aria-label="Fechar janela"
            className="rounded-lg px-2 py-1 text-xs text-ink-muted hover:bg-subtle hover:text-ink"
          >
            ✕
          </button>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          {descricao}
        </p>

        <form onSubmit={enviar} className="mt-5 space-y-4">
          {exigirPalavraExcluir && (
            <div>
              <label
                htmlFor="reauth-excluir"
                className="mb-1 block text-xs font-semibold text-ink"
              >
                Digite <strong>EXCLUIR</strong> para confirmar
              </label>
              <input
                id="reauth-excluir"
                type="text"
                autoComplete="off"
                value={confirmacao}
                onChange={(e) => setConfirmacao(e.target.value)}
                placeholder="EXCLUIR"
                className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink focus:border-[var(--danger)] focus:outline-none sm:text-sm"
              />
            </div>
          )}

          {adminInfo.tem_senha ? (
            <div>
              <label
                htmlFor="reauth-senha"
                className="mb-1 block text-xs font-semibold text-ink"
              >
                Sua senha de administrador
              </label>
              <input
                id="reauth-senha"
                type="password"
                autoComplete="current-password"
                maxLength={72}
                value={senhaAdmin}
                onChange={(e) => setSenhaAdmin(e.target.value)}
                placeholder="Digite sua senha atual"
                className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
              />
            </div>
          ) : (
            <div>
              <label
                htmlFor="reauth-email"
                className="mb-1 block text-xs font-semibold text-ink"
              >
                Confirme seu e-mail de administrador ({adminInfo.email})
              </label>
              <input
                id="reauth-email"
                type="email"
                autoComplete="email"
                value={emailConfirmacao}
                onChange={(e) => setEmailConfirmacao(e.target.value)}
                placeholder={adminInfo.email}
                className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
              />
            </div>
          )}

          {erroLocal && (
            <p className="rounded-lg bg-[var(--danger-soft)] px-3 py-2 text-xs font-semibold text-[var(--danger)]">
              {erroLocal}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={processando}
              onClick={aoCancelar}
              className="btn-sutil rounded-xl border border-line bg-page px-4 py-2 text-xs font-semibold text-ink"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={processando}
              className={`btn-moderno rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-60 ${
                perigoso
                  ? "bg-[var(--danger)] hover:opacity-90"
                  : "bg-accent hover:bg-accent-hover"
              }`}
            >
              {processando ? "Confirmando..." : textoBotao}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
