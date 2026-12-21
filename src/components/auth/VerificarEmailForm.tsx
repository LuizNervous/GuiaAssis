"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { ApiError, apiRequest } from "@/lib/api";
import { useMontado } from "@/lib/useMontado";
import type { RespostaAuth } from "@/types";

export function VerificarEmailForm() {
  const router = useRouter();
  const { entrar } = useAuth();
  const { mostrarAlerta } = useToast();

  const montado = useMontado();
  const [emailPendente, setEmailPendente] = useState<string>("");
  const [lido, setLido] = useState(false);
  // Lê o e-mail pendente uma única vez, ao montar no cliente.
  if (montado && !lido) {
    setLido(true);
    setEmailPendente(window.sessionStorage.getItem("emailPendente") || "");
  }
  const verificadoMount = lido && emailPendente !== "";
  const [codigo, setCodigo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [reenviando, setReenviando] = useState(false);
  const [segundosRestantes, setSegundosRestantes] = useState(0);

  useEffect(() => {
    if (lido && !emailPendente) {
      router.replace("/cadastro");
    }
  }, [lido, emailPendente, router]);

  useEffect(() => {
    if (segundosRestantes <= 0) return;
    const timer = window.setInterval(() => {
      setSegundosRestantes((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [segundosRestantes]);

  async function aoEnviar(evento: React.FormEvent) {
    evento.preventDefault();
    const codigoLimpo = codigo.trim();

    if (!/^\d{6}$/.test(codigoLimpo)) {
      mostrarAlerta("Digite o código numérico de 6 dígitos.", "erro");
      return;
    }

    setEnviando(true);
    try {
      const dados = await apiRequest<RespostaAuth>("/verificar-email", {
        method: "POST",
        pularRefresh: true,
        body: { email: emailPendente, codigo: codigoLimpo },
      });

      window.sessionStorage.removeItem("emailPendente");
      entrar(dados.usuario);
      mostrarAlerta(
        `Bem-vindo, ${dados.usuario.nome}! Redirecionando...`,
        "sucesso",
        3000,
      );
      router.push("/servicos");
    } catch (erro) {
      const mensagem =
        erro instanceof ApiError
          ? erro.message
          : "Não foi possível verificar o código agora.";
      mostrarAlerta(mensagem, "erro", 5000);
    } finally {
      setEnviando(false);
    }
  }

  async function reenviarCodigo() {
    if (reenviando || segundosRestantes > 0 || !emailPendente) return;

    setReenviando(true);
    try {
      const dados = await apiRequest<{ mensagem?: string }>(
        "/reenviar-codigo",
        {
          method: "POST",
          pularRefresh: true,
          body: { email: emailPendente },
        },
      );
      mostrarAlerta(
        dados.mensagem || "Novo código enviado para o seu e-mail.",
        "sucesso",
        4000,
      );
      setSegundosRestantes(60);
    } catch (erro) {
      const mensagem =
        erro instanceof ApiError
          ? erro.message
          : "Erro ao reenviar o código.";
      mostrarAlerta(mensagem, "erro", 5000);
    } finally {
      setReenviando(false);
    }
  }

  if (!verificadoMount) {
    return (
      <p className="py-6 text-center text-sm text-ink-muted">
        Verificando dados pendentes...
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-line bg-page px-4 py-3 text-sm">
        <p className="text-xs text-ink-muted">Código enviado para</p>
        <p className="font-semibold text-ink">{emailPendente}</p>
      </div>

      <form onSubmit={aoEnviar} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="codigo-verificacao"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Código de 6 dígitos
          </label>
          <input
            id="codigo-verificacao"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={codigo}
            onChange={(e) =>
              setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="000000"
            className="w-full rounded-xl border border-line bg-page px-4 py-3.5 text-center font-mono text-2xl font-bold tracking-[0.4em] text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
          <p className="mt-1.5 text-xs text-ink-muted">
            O código expira em 15 minutos e aceita até 5 tentativas.
          </p>
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="min-h-[46px] w-full rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {enviando ? "Verificando..." : "Verificar e entrar"}
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <button
          type="button"
          disabled={reenviando || segundosRestantes > 0}
          onClick={() => void reenviarCodigo()}
          className="font-semibold text-accent hover:underline disabled:cursor-not-allowed disabled:opacity-60"
        >
          {reenviando
            ? "Enviando..."
            : segundosRestantes > 0
              ? `Reenviar código (${segundosRestantes}s)`
              : "Reenviar código"}
        </button>

        <Link href="/cadastro" className="text-ink-muted hover:text-ink">
          Usar outro e-mail
        </Link>
      </div>
    </div>
  );
}
