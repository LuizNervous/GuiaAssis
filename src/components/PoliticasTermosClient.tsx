"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useToast } from "@/contexts/ToastContext";
import { ConteudoPrivacidade } from "./politicas/ConteudoPrivacidade";
import { ConteudoTermos } from "./politicas/ConteudoTermos";
import {
  EMAIL_CONTATO,
  SECOES_PRIVACIDADE,
  SECOES_TERMOS,
  type DocId,
} from "./politicas/secoesPoliticas";

export function PoliticasTermosClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { mostrarAlerta } = useToast();

  const docParam = searchParams.get("doc");
  const docInicial: DocId = docParam === "privacidade" ? "privacidade" : "termos";

  const [docAtual, setDocAtual] = useState<DocId>(docInicial);
  const [busca, setBusca] = useState("");
  const [progresso, setProgresso] = useState(0);
  const [secaoAtiva, setSecaoAtiva] = useState(SECOES_TERMOS[0].id);
  const [indiceMobileAberto, setIndiceMobileAberto] = useState(false);
  const [acordeoesAbertos, setAcordeoesAbertos] = useState<Record<string, boolean>>({});

  const [docParamAnterior, setDocParamAnterior] = useState(docParam);
  if (docParam !== docParamAnterior) {
    setDocParamAnterior(docParam);
    setDocAtual(docParam === "privacidade" ? "privacidade" : "termos");
  }

  const secoes = docAtual === "termos" ? SECOES_TERMOS : SECOES_PRIVACIDADE;

  const secoesFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return secoes;
    return secoes.filter(
      (s) =>
        s.titulo.toLowerCase().includes(termo) ||
        s.indice.toLowerCase().includes(termo) ||
        s.textoBusca.includes(termo),
    );
  }, [busca, secoes]);

  const idsVisiveis = useMemo(
    () => new Set(secoesFiltradas.map((s) => s.id)),
    [secoesFiltradas],
  );

  if (secoesFiltradas.length > 0 && !idsVisiveis.has(secaoAtiva)) {
    setSecaoAtiva(secoesFiltradas[0].id);
  }

  useEffect(() => {
    const aoRolar = () => {
      const alturaTotal =
        document.documentElement.scrollHeight - window.innerHeight;
      const percentual =
        alturaTotal > 0
          ? Math.min(100, Math.max(0, Math.round((window.scrollY / alturaTotal) * 100)))
          : 0;
      setProgresso(percentual);

      for (let i = secoesFiltradas.length - 1; i >= 0; i--) {
        const el = document.getElementById(secoesFiltradas[i].id);
        if (el && el.getBoundingClientRect().top <= 160) {
          setSecaoAtiva(secoesFiltradas[i].id);
          break;
        }
      }
    };

    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, [secoesFiltradas]);

  function trocarDocumento(novoDoc: DocId, rolarTopo = false) {
    setDocAtual(novoDoc);
    setBusca("");
    setIndiceMobileAberto(false);
    router.replace(`/politicas-termos?doc=${novoDoc}`, { scroll: false });
    if (rolarTopo) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function copiarTexto(texto: string, feedback: string) {
    try {
      await navigator.clipboard.writeText(texto);
      mostrarAlerta(feedback, "sucesso", 2800);
    } catch {
      mostrarAlerta("Não foi possível copiar automaticamente.", "erro", 3000);
    }
  }

  function copiarAncora(id: string) {
    const url = `${window.location.origin}/politicas-termos?doc=${docAtual}#${id}`;
    void copiarTexto(url, "Link da seção copiado!");
  }

  const chavesAcordeoesDoc =
    docAtual === "termos"
      ? ["mod-bloqueio", "comerciantes"]
      : ["ip-codigos", "armazenamento-local", "responsaveis-lgpd"];

  const todosAbertos = chavesAcordeoesDoc.every((k) => acordeoesAbertos[k]);

  function alternarTodosAcordeoes() {
    const proximoEstado = !todosAbertos;
    setAcordeoesAbertos((anterior) => {
      const atualizado = { ...anterior };
      for (const chave of chavesAcordeoesDoc) {
        atualizado[chave] = proximoEstado;
      }
      return atualizado;
    });
  }

  function alternarAcordeao(chave: string) {
    setAcordeoesAbertos((anterior) => ({
      ...anterior,
      [chave]: !anterior[chave],
    }));
  }

  const tituloSecaoAtual =
    secoesFiltradas.find((s) => s.id === secaoAtiva)?.indice || "Nesta página";

  return (
    <div className="relative">
      {/* Barra fixa de progresso de leitura */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 z-[950] h-1 w-full bg-transparent"
      >
        <div
          className="h-full bg-accent transition-[width] duration-150"
          style={{ width: `${progresso}%` }}
        />
      </div>

      {/* Cabeçalho editorial */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-ink-muted">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 font-semibold text-accent">
              Central de Transparência
            </span>
            <span>Atualizado em 3 de dezembro de 2026</span>
          </div>

          <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            Sem letras miúdas, direto ao ponto.
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-secondary">
            Aqui você encontra as regras de uso do{" "}
            <strong className="font-semibold text-ink">Guia Assis</strong> e
            exatamente o que fazemos (e o que não fazemos) com as informações da
            sua conta.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Escolha o documento legal"
              className="grid w-full grid-cols-2 rounded-xl border border-line bg-page p-1 sm:inline-flex sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                id="tab-termos"
                aria-selected={docAtual === "termos"}
                aria-controls="doc-termos"
                onClick={() => trocarDocumento("termos")}
                className={`min-h-[40px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                  docAtual === "termos"
                    ? "bg-accent text-accent-contrast"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                Termos de Uso
              </button>
              <button
                type="button"
                role="tab"
                id="tab-privacidade"
                aria-selected={docAtual === "privacidade"}
                aria-controls="doc-privacidade"
                onClick={() => trocarDocumento("privacidade")}
                className={`min-h-[40px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                  docAtual === "privacidade"
                    ? "bg-accent text-accent-contrast"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                Política de Privacidade
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="rounded-lg border border-line bg-page px-3 py-2 font-medium text-ink-secondary">
                {docAtual === "termos"
                  ? "~4 min de leitura"
                  : "~5 min de leitura"}
              </span>
              <button
                type="button"
                onClick={() =>
                  void copiarTexto(EMAIL_CONTATO, "E-mail copiado!")
                }
                className="rounded-lg border border-line bg-page px-3 py-2 font-medium text-ink transition-colors hover:border-accent hover:text-accent"
              >
                {EMAIL_CONTATO}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Índice mobile compacto */}
      <div className="sticky top-[65px] z-[800] border-b border-line bg-surface/95 backdrop-blur-sm lg:hidden">
        <div className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => setIndiceMobileAberto((v) => !v)}
            aria-expanded={indiceMobileAberto}
            className="flex w-full items-center justify-between text-left text-sm font-medium text-ink"
          >
            <span className="truncate">{tituloSecaoAtual}</span>
            <span className="ml-3 shrink-0 text-xs font-semibold text-accent">
              {progresso}% {indiceMobileAberto ? "▲" : "▼"}
            </span>
          </button>

          {indiceMobileAberto && (
            <ul className="mt-2.5 space-y-1 border-t border-line pt-2.5 text-sm">
              {secoesFiltradas.map((sec) => (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    onClick={() => setIndiceMobileAberto(false)}
                    className={`block rounded-lg px-2.5 py-1.5 ${
                      secaoAtiva === sec.id
                        ? "bg-accent-soft font-semibold text-accent"
                        : "text-ink-secondary hover:bg-subtle"
                    }`}
                  >
                    {sec.indice}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Layout Principal: Sidebar + Conteúdo */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar desktop */}
        <aside
          aria-label="Índice do documento"
          className="hidden lg:col-span-4 lg:block xl:col-span-3"
        >
          <div className="sticky top-24 space-y-5 rounded-2xl border border-line bg-surface p-5">
            {/* Progresso */}
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                <span>Progresso de leitura</span>
                <strong className="text-ink">{progresso}%</strong>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-150"
                  style={{ width: `${progresso}%` }}
                />
              </div>
            </div>

            {/* Busca */}
            <div className="relative">
              <label htmlFor="campoBuscaLegal" className="sr-only">
                Procurar assunto neste documento
              </label>
              <input
                type="search"
                id="campoBuscaLegal"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar (ex: GPS, foto)"
                autoComplete="off"
                className="w-full rounded-xl border border-line bg-page px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
              />
            </div>

            {/* Índice */}
            <nav aria-label="Seções do documento atual">
              <ul className="space-y-1 text-sm">
                {secoesFiltradas.map((sec) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className={`block rounded-lg px-3 py-2 transition-colors ${
                        secaoAtiva === sec.id
                          ? "bg-accent-soft font-semibold text-accent"
                          : "text-ink-secondary hover:bg-subtle hover:text-ink"
                      }`}
                    >
                      {sec.indice}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Atalhos */}
            <div className="space-y-2 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full rounded-xl border border-line bg-page px-3.5 py-2 text-left text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-subtle"
              >
                Imprimir ou salvar PDF
              </button>
              <button
                type="button"
                onClick={alternarTodosAcordeoes}
                className="w-full rounded-xl border border-line bg-page px-3.5 py-2 text-left text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-subtle"
              >
                {todosAbertos
                  ? "Recolher detalhes"
                  : "Abrir todos os detalhes"}
              </button>
            </div>
          </div>
        </aside>

        {/* Conteúdo */}
        <div className="space-y-10 lg:col-span-8 xl:col-span-9">
          {busca.trim() !== "" && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm">
              <span className="text-ink-secondary">
                {secoesFiltradas.length === 0
                  ? `Nenhuma seção encontrada para "${busca}".`
                  : `Mostrando ${secoesFiltradas.length} de ${secoes.length} seções para "${busca}".`}
              </span>
              <button
                type="button"
                onClick={() => setBusca("")}
                className="font-semibold text-accent hover:underline"
              >
                Mostrar tudo
              </button>
            </div>
          )}

          {/* DOCUMENTO 1: TERMOS DE USO */}
          {docAtual === "termos" && (
            <ConteudoTermos
              busca={busca}
              idsVisiveis={idsVisiveis}
              acordeoesAbertos={acordeoesAbertos}
              alternarAcordeao={alternarAcordeao}
              trocarDocumento={trocarDocumento}
              copiarAncora={copiarAncora}
            />
          )}

          {docAtual === "privacidade" && (
            <ConteudoPrivacidade
              busca={busca}
              idsVisiveis={idsVisiveis}
              acordeoesAbertos={acordeoesAbertos}
              alternarAcordeao={alternarAcordeao}
              trocarDocumento={trocarDocumento}
              copiarAncora={copiarAncora}
            />
          )}

          {/* Cartão fixo de contato */}
          <section className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-xl">
              <h2 className="text-lg font-bold text-ink sm:text-xl">
                Ficou alguma dúvida? Fale com a gente
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                Para dúvidas sobre privacidade, solicitações da LGPD, correção
                de locais ou sugestões sobre o Guia Assis, escreva diretamente
                para a nossa equipe.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={`mailto:${EMAIL_CONTATO}?subject=Contato%20-%20Guia%20Assis`}
                className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover"
              >
                Enviar e-mail
              </a>
              <button
                type="button"
                onClick={() =>
                  void copiarTexto(EMAIL_CONTATO, "E-mail copiado!")
                }
                className="rounded-xl border border-line bg-page px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent"
              >
                Copiar e-mail
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
