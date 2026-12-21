"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useToast } from "@/contexts/ToastContext";
import { ApiError, apiRequest } from "@/lib/api";
import { useMontado } from "@/lib/useMontado";
import {
  PasswordStrengthPanel,
  senhaEhValida,
} from "./PasswordStrengthPanel";

export function RecuperarSenhaForm() {
  const router = useRouter();
  const { mostrarAlerta } = useToast();

  const [etapa, setEtapa] = useState<1 | 2>(1);
  const montado = useMontado();
  const [emailEditado, setEmail] = useState<string | null>(null);
  const email =
    emailEditado ??
    (montado ? window.sessionStorage.getItem("emailRecuperacao") || "" : "");
  const [codigo, setCodigo] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const [enviandoCodigo, setEnviandoCodigo] = useState(false);
  const [redefinindo, setRedefinindo] = useState(false);
  const [segundosReenvio, setSegundosReenvio] = useState(0);

  useEffect(() => {
    if (segundosReenvio <= 0) return;
    const timer = window.setInterval(() => {
      setSegundosReenvio((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [segundosReenvio]);

  async function solicitarCodigo(evento?: React.FormEvent) {
    evento?.preventDefault();
    const emailLimpo = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
      mostrarAlerta("Informe um e-mail válido.", "erro");
      return;
    }

    setEnviandoCodigo(true);
    try {
      const dados = await apiRequest<{ mensagem?: string }>("/esqueci-senha", {
        method: "POST",
        pularRefresh: true,
        body: { email: emailLimpo },
      });

      window.sessionStorage.setItem("emailRecuperacao", emailLimpo);
      setEmail(emailLimpo);
      setEtapa(2);
      setSegundosReenvio(60);
      mostrarAlerta(
        dados.mensagem ||
          "Se o e-mail estiver cadastrado, enviamos um código de 6 dígitos.",
        "sucesso",
        4500,
      );
    } catch (erro) {
      const msg =
        erro instanceof ApiError
          ? erro.message
          : "Não foi possível enviar o código agora.";
      mostrarAlerta(msg, "erro", 5000);
    } finally {
      setEnviandoCodigo(false);
    }
  }

  async function aoRedefinir(evento: React.FormEvent) {
    evento.preventDefault();

    const codigoLimpo = codigo.trim();
    if (!/^\d{6}$/.test(codigoLimpo)) {
      mostrarAlerta("Informe o código numérico de 6 dígitos.", "erro");
      return;
    }

    if (!senhaEhValida(novaSenha)) {
      mostrarAlerta(
        "A nova senha precisa cumprir todos os requisitos de segurança.",
        "erro",
      );
      return;
    }

    if (novaSenha !== confirmarSenha) {
      mostrarAlerta("As senhas não coincidem.", "erro");
      return;
    }

    setRedefinindo(true);
    try {
      const dados = await apiRequest<{ mensagem?: string }>(
        "/redefinir-senha",
        {
          method: "POST",
          pularRefresh: true,
          body: {
            email: email.trim().toLowerCase(),
            codigo: codigoLimpo,
            novaSenha,
          },
        },
      );

      window.sessionStorage.removeItem("emailRecuperacao");
      mostrarAlerta(
        dados.mensagem || "Senha redefinida com sucesso! Entre com a nova senha.",
        "sucesso",
        4500,
      );
      router.push("/login");
    } catch (erro) {
      const msg =
        erro instanceof ApiError
          ? erro.message
          : "Não foi possível redefinir a senha agora.";
      mostrarAlerta(msg, "erro", 5000);
    } finally {
      setRedefinindo(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Indicador de 2 passos */}
      <ol className="grid grid-cols-2 gap-3 text-xs">
        <li
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 font-semibold ${
            etapa === 1
              ? "border-accent bg-accent-soft text-accent"
              : "border-[var(--success)]/50 bg-page text-[var(--success)]"
          }`}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-current/15 text-[11px]">
            {etapa === 2 ? "✓" : "1"}
          </span>
          <span>Informar e-mail</span>
        </li>
        <li
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 font-semibold ${
            etapa === 2
              ? "border-accent bg-accent-soft text-accent"
              : "border-line bg-page text-ink-muted"
          }`}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-current/15 text-[11px]">
            2
          </span>
          <span>Nova senha</span>
        </li>
      </ol>

      {etapa === 1 ? (
        <form onSubmit={solicitarCodigo} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="rec-email"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              E-mail da conta
            </label>
            <input
              id="rec-email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full rounded-xl border border-line bg-page px-4 py-3 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={enviandoCodigo}
            className="min-h-[46px] w-full rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {enviandoCodigo ? "Enviando código..." : "Enviar código por e-mail"}
          </button>
        </form>
      ) : (
        <form onSubmit={aoRedefinir} className="space-y-4" noValidate>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-page px-4 py-2.5 text-xs">
            <div className="min-w-0">
              <span className="block text-ink-muted">E-mail</span>
              <strong className="block truncate text-ink">{email}</strong>
            </div>
            <button
              type="button"
              onClick={() => setEtapa(1)}
              className="shrink-0 font-semibold text-accent hover:underline"
            >
              Trocar
            </button>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="rec-codigo"
                className="block text-xs font-semibold text-ink"
              >
                Código de 6 dígitos
              </label>
              <button
                type="button"
                disabled={enviandoCodigo || segundosReenvio > 0}
                onClick={() => void solicitarCodigo()}
                className="text-xs font-semibold text-accent hover:underline disabled:opacity-60"
              >
                {segundosReenvio > 0
                  ? `Reenviar (${segundosReenvio}s)`
                  : "Reenviar código"}
              </button>
            </div>
            <input
              id="rec-codigo"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={codigo}
              onChange={(e) =>
                setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
              className="w-full rounded-xl border border-line bg-page px-4 py-3 text-center font-mono text-xl font-bold tracking-[0.35em] text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="rec-nova-senha"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              Nova senha
            </label>
            <div className="relative">
              <input
                id="rec-nova-senha"
                type={mostrarSenha ? "text" : "password"}
                autoComplete="new-password"
                required
                maxLength={72}
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="Crie uma nova senha forte"
                className="w-full rounded-xl border border-line bg-page py-3 pr-16 pl-4 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setMostrarSenha((v) => !v)}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-ink-muted hover:bg-subtle hover:text-ink"
              >
                {mostrarSenha ? "Ocultar" : "Ver"}
              </button>
            </div>
          </div>

          <PasswordStrengthPanel senha={novaSenha} />

          <div>
            <label
              htmlFor="rec-confirmar"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              Confirmar nova senha
            </label>
            <input
              id="rec-confirmar"
              type={mostrarSenha ? "text" : "password"}
              autoComplete="new-password"
              required
              maxLength={72}
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              placeholder="Repita a nova senha"
              className="w-full rounded-xl border border-line bg-page px-4 py-3 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={redefinindo}
            className="min-h-[46px] w-full rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {redefinindo ? "Redefinindo senha..." : "Redefinir senha"}
          </button>

          <p className="text-xs leading-relaxed text-ink-muted">
            Por segurança, ao redefinir sua senha todas as sessões anteriores
            são encerradas automaticamente.
          </p>
        </form>
      )}
    </div>
  );
}
