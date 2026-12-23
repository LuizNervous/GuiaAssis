"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { ApiError, fazerLogin } from "@/lib/api";
import { sanitizarDestinoPosLogin } from "@/lib/redirecionamento";
import { GoogleLoginButton } from "./GoogleLoginButton";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const destinoPosLogin = sanitizarDestinoPosLogin(searchParams.get("next"));
  const { usuario, entrar } = useAuth();
  const { mostrarAlerta } = useToast();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (usuario) {
      router.replace(destinoPosLogin);
    }
  }, [destinoPosLogin, router, usuario]);

  async function aoEnviar(evento: React.FormEvent) {
    evento.preventDefault();

    const emailLimpo = email.trim().toLowerCase();
    if (!emailLimpo || !senha) {
      mostrarAlerta("Preencha o e-mail e a senha.", "erro");
      return;
    }

    setEnviando(true);
    try {
      const dados = await fazerLogin(emailLimpo, senha);
      entrar(dados.usuario);
      mostrarAlerta(
        `Bem-vindo, ${dados.usuario.nome}! Redirecionando...`,
        "sucesso",
        3000,
      );
      router.refresh();
      router.push(destinoPosLogin);
    } catch (erro) {
      if (
        erro instanceof ApiError &&
        erro.status === 403 &&
        erro.dados?.precisaVerificar
      ) {
        window.sessionStorage.setItem("emailPendente", emailLimpo);
        mostrarAlerta(erro.message, "erro", 4000);
        router.push("/verificar-email");
        return;
      }

      const mensagem =
        erro instanceof ApiError
          ? erro.message
          : "Erro de conexão com o servidor.";
      mostrarAlerta(mensagem, "erro", 5000);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={aoEnviar} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            E-mail
          </label>
          <input
            id="login-email"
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

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-senha"
              className="block text-xs font-semibold text-ink"
            >
              Senha
            </label>
            <Link
              href="/recuperar-senha"
              onClick={() => {
                const limpo = email.trim().toLowerCase();
                if (limpo) {
                  window.sessionStorage.setItem("emailRecuperacao", limpo);
                }
              }}
              className="text-xs font-semibold text-accent hover:underline"
            >
              Esqueci minha senha
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-senha"
              type={mostrarSenha ? "text" : "password"}
              autoComplete="current-password"
              required
              maxLength={72}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Digite sua senha"
              className="w-full rounded-xl border border-line bg-page py-3 pr-16 pl-4 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
            />
            <button
              type="button"
              onClick={() => setMostrarSenha((v) => !v)}
              aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-ink-muted hover:bg-subtle hover:text-ink"
            >
              {mostrarSenha ? "Ocultar" : "Ver"}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="min-h-[46px] w-full rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {enviando ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-1 border-t border-line" />
        <span className="px-3 text-xs font-medium text-ink-muted">ou</span>
        <div className="flex-1 border-t border-line" />
      </div>

      <GoogleLoginButton
        texto="signin_with"
        destinoPosLogin={destinoPosLogin}
      />
    </div>
  );
}
