"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useAccessibility } from "@/contexts/AccessibilityContext";
import { useConsent } from "@/contexts/ConsentContext";
import { useMontado } from "@/lib/useMontado";
import type { TemaAcessibilidade } from "@/types";

interface NavItem {
  href: string;
  label: string;
}

interface AccessibilityDrawerProps {
  aberto: boolean;
  aoFechar: () => void;
  itensNavegacao: NavItem[];
  rotaAtual: string;
}

interface OpcaoTema {
  id: TemaAcessibilidade;
  nome: string;
  descricao: string;
  grupo: "geral" | "daltonismo";
  corFundo: string;
  corDestaque: string;
}

const OPCOES_TEMA: OpcaoTema[] = [
  {
    id: "padrao",
    nome: "Padrão",
    descricao: "Claro e equilibrado",
    grupo: "geral",
    corFundo: "#f4f7fb",
    corDestaque: "#2563eb",
  },
  {
    id: "escuro",
    nome: "Modo Escuro",
    descricao: "Menor brilho noturno",
    grupo: "geral",
    corFundo: "#0d1321",
    corDestaque: "#60a5fa",
  },
  {
    id: "contraste",
    nome: "Alto Contraste",
    descricao: "Preto e amarelo",
    grupo: "geral",
    corFundo: "#000000",
    corDestaque: "#ffff00",
  },
  {
    id: "tricromacia",
    nome: "Tricromacia Anômala",
    descricao: "Saturação reforçada",
    grupo: "daltonismo",
    corFundo: "#e6f4ea",
    corDestaque: "#007a3d",
  },
  {
    id: "dicromacia",
    nome: "Dicromacia",
    descricao: "Azul e amarelo",
    grupo: "daltonismo",
    corFundo: "#001f3f",
    corDestaque: "#ffd700",
  },
  {
    id: "monocromacia",
    nome: "Monocromacia",
    descricao: "Escala de cinza",
    grupo: "daltonismo",
    corFundo: "#ffffff",
    corDestaque: "#111111",
  },
];

export function AccessibilityDrawer({
  aberto,
  aoFechar,
  itensNavegacao,
  rotaAtual,
}: AccessibilityDrawerProps) {
  const {
    tema,
    tamanhoFonte,
    mudarTema,
    mudarTamanhoFonte,
    resetarPreferencias,
  } = useAccessibility();
  const { permiteTerceiros, aceitarTodos } = useConsent();
  const montado = useMontado();

  const temaExibido: TemaAcessibilidade = montado ? tema : "padrao";
  const fonteExibida = montado ? tamanhoFonte : 100;

  useEffect(() => {
    if (!aberto) return;
    const aoPressionarTecla = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") aoFechar();
    };
    window.addEventListener("keydown", aoPressionarTecla);
    return () => window.removeEventListener("keydown", aoPressionarTecla);
  }, [aberto, aoFechar]);

  const temasGerais = OPCOES_TEMA.filter((t) => t.grupo === "geral");
  const temasDaltonismo = OPCOES_TEMA.filter((t) => t.grupo === "daltonismo");

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={aoFechar}
        className={`fixed inset-0 z-[1050] bg-black/45 backdrop-blur-[2px] transition-opacity duration-200 ${
          aberto
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* Painel lateral */}
      <aside
        id="menuConfiguracoes"
        role="dialog"
        aria-modal="true"
        aria-label="Configurações e acessibilidade"
        aria-hidden={!aberto}
        inert={!aberto}
        className={`fixed top-0 right-0 z-[1100] flex h-dvh w-full max-w-sm flex-col border-l border-line bg-surface text-ink shadow-2xl transition-transform duration-300 ease-out ${
          aberto ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-ink">
              Configurações
            </h2>
            <p className="text-xs text-ink-muted">
              Aparência, leitura e idioma
            </p>
          </div>
          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar configurações"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-subtle text-ink transition-colors hover:border-line-strong hover:bg-accent-soft"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Navegação mobile */}
          <nav aria-label="Navegação mobile" className="md:hidden">
            <h3 className="mb-2.5 text-sm font-semibold text-ink">Navegação</h3>
            <ul className="space-y-1">
              {itensNavegacao.map((item) => {
                const ativo =
                  item.href === "/"
                    ? rotaAtual === "/"
                    : rotaAtual.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={aoFechar}
                      aria-current={ativo ? "page" : undefined}
                      className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        ativo
                          ? "bg-accent-soft text-accent"
                          : "text-ink-secondary hover:bg-subtle hover:text-ink"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <hr className="mt-5 border-line" />
          </nav>

          {/* Controle de tamanho do texto */}
          <section aria-labelledby="titulo-tamanho-texto">
            <div className="mb-2.5 flex items-center justify-between">
              <h3
                id="titulo-tamanho-texto"
                className="text-sm font-semibold text-ink"
              >
                Tamanho do texto
              </h3>
              <span className="rounded-md bg-subtle px-2 py-0.5 text-xs font-semibold text-ink">
                {fonteExibida}%
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-line bg-page px-3.5 py-3">
              <button
                type="button"
                onClick={() => mudarTamanhoFonte(fonteExibida - 10)}
                aria-label="Diminuir tamanho do texto"
                className="rounded-md px-1.5 py-0.5 text-xs font-bold text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
              >
                -A
              </button>
              <input
                type="range"
                id="alterarTexto"
                min={80}
                max={150}
                step={10}
                value={fonteExibida}
                onChange={(e) => mudarTamanhoFonte(Number(e.target.value))}
                aria-label="Ajustar tamanho do texto"
                className="h-1.5 flex-1 cursor-pointer accent-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => mudarTamanhoFonte(fonteExibida + 10)}
                aria-label="Aumentar tamanho do texto"
                className="rounded-md px-1.5 py-0.5 text-sm font-bold text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
              >
                A+
              </button>
            </div>
          </section>

          {/* Temas visuais */}
          <section aria-labelledby="titulo-temas" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="titulo-temas" className="text-sm font-semibold text-ink">
                Tema visual
              </h3>
              {(temaExibido !== "padrao" || fonteExibida !== 100) && (
                <button
                  type="button"
                  onClick={resetarPreferencias}
                  className="text-xs font-medium text-accent underline-offset-2 hover:underline"
                >
                  Restaurar padrão
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {temasGerais.map((opcao) => {
                const selecionado = temaExibido === opcao.id;
                return (
                  <button
                    key={opcao.id}
                    type="button"
                    onClick={() => mudarTema(opcao.id)}
                    aria-pressed={selecionado}
                    className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors ${
                      selecionado
                        ? "border-accent bg-accent-soft"
                        : "border-line bg-page hover:border-line-strong"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-black/15"
                      style={{
                        background: `linear-gradient(135deg, ${opcao.corFundo} 50%, ${opcao.corDestaque} 50%)`,
                      }}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-ink">
                        {opcao.nome}
                      </span>
                      <span className="block truncate text-[11px] text-ink-muted">
                        {opcao.descricao}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-ink-muted">
                Acessibilidade visual (Daltonismo)
              </p>
              <div className="grid grid-cols-1 gap-2">
                {temasDaltonismo.map((opcao) => {
                  const selecionado = temaExibido === opcao.id;
                  return (
                    <button
                      key={opcao.id}
                      type="button"
                      onClick={() => mudarTema(opcao.id)}
                      aria-pressed={selecionado}
                      className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        selecionado
                          ? "border-accent bg-accent-soft"
                          : "border-line bg-page hover:border-line-strong"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-6 w-6 shrink-0 rounded-full border border-black/15"
                        style={{
                          background: `linear-gradient(135deg, ${opcao.corFundo} 50%, ${opcao.corDestaque} 50%)`,
                        }}
                      />
                      <span className="flex-1">
                        <span className="block text-xs font-semibold text-ink">
                          {opcao.nome}
                        </span>
                        <span className="block text-[11px] text-ink-muted">
                          {opcao.descricao}
                        </span>
                      </span>
                      {selecionado && (
                        <span className="text-xs font-semibold text-accent">
                          Ativo
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Google Tradutor */}
          <section aria-labelledby="titulo-idioma">
            <h3
              id="titulo-idioma"
              className="mb-2 text-sm font-semibold text-ink"
            >
              Idioma / Language
            </h3>
            <div
              id="google_translate_element"
              className={permiteTerceiros ? "min-h-10" : "hidden"}
              suppressHydrationWarning
            />
            {!permiteTerceiros && (
              <div className="space-y-2.5 rounded-xl border border-line bg-page p-3.5 text-xs text-ink-secondary">
                <p className="leading-relaxed">
                  A tradução automática utiliza o serviço externo do Google
                  Tradutor.
                </p>
                <button
                  type="button"
                  onClick={aceitarTodos}
                  className="min-h-[38px] rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-accent-contrast transition-colors hover:bg-accent-hover"
                >
                  Ativar tradução
                </button>
              </div>
            )}
          </section>
        </div>

        <div className="flex items-center justify-center gap-3 border-t border-line px-6 py-3.5 text-xs text-ink-muted">
          <Link
            href="/politicas-termos?doc=termos"
            onClick={aoFechar}
            className="hover:text-accent hover:underline"
          >
            Termos de Uso
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href="/politicas-termos?doc=privacidade"
            onClick={aoFechar}
            className="hover:text-accent hover:underline"
          >
            Privacidade
          </Link>
        </div>
      </aside>
    </>
  );
}
