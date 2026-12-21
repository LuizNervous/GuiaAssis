"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { ApiError, apiRequest } from "@/lib/api";
import { useMontado } from "@/lib/useMontado";
import { GoogleLoginButton } from "./GoogleLoginButton";
import {
  PasswordStrengthPanel,
  senhaEhValida,
} from "./PasswordStrengthPanel";

function validarIdadePermitida(dataStr: string): boolean {
  if (!dataStr) return false;
  const partes = dataStr.split("-").map(Number);
  if (partes.length !== 3 || partes.some(Number.isNaN)) return false;

  const [ano, mes, dia] = partes;
  const nascimento = new Date(ano, mes - 1, dia);
  const hoje = new Date();

  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const difMes = hoje.getMonth() - nascimento.getMonth();
  if (difMes < 0 || (difMes === 0 && hoje.getDate() < nascimento.getDate())) {
    idade--;
  }
  return idade >= 3 && idade <= 110;
}

export function CadastroForm() {
  const router = useRouter();
  const { usuario } = useAuth();
  const { mostrarAlerta } = useToast();

  const [nome, setNome] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const montado = useMontado();
  const limitesData = useMemo<{ min?: string; max?: string }>(() => {
    if (!montado) return {};
    const hoje = new Date();
    const maxData = new Date(
      hoje.getFullYear() - 3,
      hoje.getMonth(),
      hoje.getDate(),
    );
    const minData = new Date(
      hoje.getFullYear() - 110,
      hoje.getMonth(),
      hoje.getDate(),
    );
    return {
      min: minData.toISOString().split("T")[0],
      max: maxData.toISOString().split("T")[0],
    };
  }, [montado]);

  useEffect(() => {
    if (usuario) {
      router.replace("/servicos");
    }
  }, [router, usuario]);

  const senhasCoincidem =
    confirmarSenha.length > 0 && senha === confirmarSenha;

  async function aoEnviar(evento: React.FormEvent) {
    evento.preventDefault();

    const nomeLimpo = nome.trim().replace(/\s+/g, " ");
    const emailLimpo = email.trim().toLowerCase();

    if (!nomeLimpo || !dataNascimento || !emailLimpo || !senha) {
      mostrarAlerta("Preencha todos os campos obrigatórios.", "erro");
      return;
    }

    if (nomeLimpo.length < 3 || !nomeLimpo.includes(" ")) {
      mostrarAlerta("Digite seu nome e sobrenome.", "erro");
      return;
    }

    if (!validarIdadePermitida(dataNascimento)) {
      mostrarAlerta("Informe uma data de nascimento válida.", "erro");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
      mostrarAlerta("Formato de e-mail inválido.", "erro");
      return;
    }

    if (!senhaEhValida(senha)) {
      mostrarAlerta(
        "A senha precisa cumprir todos os requisitos de segurança.",
        "erro",
      );
      return;
    }

    if (senha !== confirmarSenha) {
      mostrarAlerta("As senhas não coincidem.", "erro");
      return;
    }

    setEnviando(true);
    try {
      const dados = await apiRequest<{ mensagem?: string }>("/cadastro", {
        method: "POST",
        pularRefresh: true,
        body: {
          nome: nomeLimpo,
          data_nascimento: dataNascimento,
          email: emailLimpo,
          senha,
        },
      });

      window.sessionStorage.setItem("emailPendente", emailLimpo);
      mostrarAlerta(
        dados.mensagem || "Código de verificação enviado para o seu e-mail!",
        "sucesso",
        4000,
      );
      router.push("/verificar-email");
    } catch (erro) {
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
            htmlFor="cad-nome"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Nome completo
          </label>
          <input
            id="cad-nome"
            type="text"
            autoComplete="name"
            required
            maxLength={150}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Maria Oliveira"
            className="w-full rounded-xl border border-line bg-page px-4 py-3 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cad-data"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              Data de nascimento
            </label>
            <input
              id="cad-data"
              type="date"
              required
              min={limitesData.min}
              max={limitesData.max}
              value={dataNascimento}
              onChange={(e) => setDataNascimento(e.target.value)}
              className="w-full rounded-xl border border-line bg-page px-3.5 py-3 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="cad-email"
              className="mb-1.5 block text-xs font-semibold text-ink"
            >
              E-mail
            </label>
            <input
              id="cad-email"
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
        </div>

        <div>
          <label
            htmlFor="cad-senha"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Senha
          </label>
          <div className="relative">
            <input
              id="cad-senha"
              type={mostrarSenha ? "text" : "password"}
              autoComplete="new-password"
              required
              maxLength={72}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Crie uma senha forte"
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

        <PasswordStrengthPanel senha={senha} />

        <div>
          <label
            htmlFor="cad-confirmar"
            className="mb-1.5 block text-xs font-semibold text-ink"
          >
            Confirmar senha
          </label>
          <input
            id="cad-confirmar"
            type={mostrarSenha ? "text" : "password"}
            autoComplete="new-password"
            required
            maxLength={72}
            value={confirmarSenha}
            onChange={(e) => setConfirmarSenha(e.target.value)}
            placeholder="Repita sua senha"
            className="w-full rounded-xl border border-line bg-page px-4 py-3 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
          />
          {confirmarSenha.length > 0 && (
            <p
              className={`mt-1.5 text-xs font-medium ${
                senhasCoincidem
                  ? "text-[var(--success)]"
                  : "text-[var(--danger)]"
              }`}
            >
              {senhasCoincidem
                ? "✓ As senhas coincidem"
                : "✕ As senhas não coincidem"}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="min-h-[46px] w-full rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {enviando ? "Criando conta..." : "Criar conta"}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-1 border-t border-line" />
        <span className="px-3 text-xs font-medium text-ink-muted">ou</span>
        <div className="flex-1 border-t border-line" />
      </div>

      <GoogleLoginButton texto="signup_with" />
    </div>
  );
}
