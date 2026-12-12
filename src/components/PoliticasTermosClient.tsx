"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useToast } from "@/contexts/ToastContext";

type DocId = "termos" | "privacidade";

interface ClausulaInfo {
  id: string;
  numero: string;
  indice: string;
  titulo: string;
  textoBusca: string;
}

const SECOES_TERMOS: ClausulaInfo[] = [
  {
    id: "termos-o-que-e",
    numero: "01",
    indice: "1. Sobre o Guia Assis",
    titulo: "Sobre o Guia Assis e aceitação",
    textoBusca:
      "sobre guia assis aceitação projeto final curso pfc informatica mapa servicos historia favoritos avaliacoes acessibilidade iassis",
  },
  {
    id: "termos-conta",
    numero: "02",
    indice: "2. Conta e segurança",
    titulo: "Cadastro, conta e segurança",
    textoBusca:
      "cadastro conta seguranca email codigo 6 digitos senha menores de idade encerramento voluntario excluir conta perfil",
  },
  {
    id: "termos-conduta",
    numero: "03",
    indice: "3. Regras de uso e avaliações",
    titulo: "Regras de boa convivência e avaliações",
    textoBusca:
      "regras boa convivencia avaliacoes estrelas tags foto perfil spam robos scrapers painel administrativo moderacao bloqueio contas",
  },
  {
    id: "termos-informacoes",
    numero: "04",
    indice: "4. Informações, mapas e IAssis",
    titulo: "Precisão das informações, rotas e IAssis",
    textoBusca:
      "precisao informacoes horarios emergencias hospitais ubs farmacias rotas google maps waze chatbot iassis botpress inteligencia artificial",
  },
  {
    id: "termos-estabelecimentos",
    numero: "05",
    indice: "5. Estabelecimentos e propriedade",
    titulo: "Propriedade intelectual e estabelecimentos listados",
    textoBusca:
      "propriedade intelectual estabelecimentos openstreetmap comerciantes atualizar remover cadastro endereco foto",
  },
  {
    id: "termos-disponibilidade",
    numero: "06",
    indice: "6. Disponibilidade e alterações",
    titulo: "Disponibilidade, responsabilidade e atualizações",
    textoBusca:
      "disponibilidade responsabilidade atualizacoes nuvem manutencao leis brasil",
  },
];

const SECOES_PRIVACIDADE: ClausulaInfo[] = [
  {
    id: "priv-coleta",
    numero: "01",
    indice: "1. Quais dados coletamos",
    titulo: "Quais dados coletamos e por quê",
    textoBusca:
      "dados coletamos lgpd lei 13709 conta tradicional nome nascimento email bcrypt google oauth perfil foto webp imagekit ip codigos hmac auditoria",
  },
  {
    id: "priv-uso",
    numero: "02",
    indice: "2. Como usamos os dados",
    titulo: "Para que usamos essas informações",
    textoBusca:
      "como usamos dados autenticacao sessao personalizacao comunidade emails transacionais spam protecao abusos",
  },
  {
    id: "priv-mapa-armazenamento",
    numero: "03",
    indice: "3. GPS, navegador e cookies",
    titulo: "Geolocalização, armazenamento local e cookies",
    textoBusca:
      "geolocalizacao gps perto de mim armazenamento local cookies httponly access_token refresh_token localstorage sessionstorage tema tamanhofonte emailpendente",
  },
  {
    id: "priv-terceiros",
    numero: "04",
    indice: "4. Serviços de terceiros",
    titulo: "Serviços externos utilizados pelo site",
    textoBusca:
      "servicos externos terceiros google oauth brevo imagekit openstreetmap leaflet botpress iassis vlibras google tradutor",
  },
  {
    id: "priv-seguranca",
    numero: "05",
    indice: "5. Segurança e retenção",
    titulo: "Como protegemos e por quanto tempo guardamos",
    textoBusca:
      "seguranca retencao https ssl bcrypt token jwt access refresh cookie httponly helmet cors sharp retencao exclusao conta foto",
  },
  {
    id: "priv-direitos",
    numero: "06",
    indice: "6. Seus direitos (LGPD)",
    titulo: "Seus direitos pela LGPD e como exercê-los",
    textoBusca:
      "direitos lgpd autoatendimento editar nome trocar foto avaliacoes favoritos excluir conta responsaveis controladora email",
  },
];

const EMAIL_CONTATO = "guia.assis.pr@gmail.com";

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

  useEffect(() => {
    setDocAtual(docParam === "privacidade" ? "privacidade" : "termos");
  }, [docParam]);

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

  useEffect(() => {
    if (secoesFiltradas.length > 0 && !idsVisiveis.has(secaoAtiva)) {
      setSecaoAtiva(secoesFiltradas[0].id);
    }
  }, [idsVisiveis, secaoAtiva, secoesFiltradas]);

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
            <article
              id="doc-termos"
              role="tabpanel"
              aria-labelledby="tab-termos"
              className="space-y-10"
            >
              {/* Resumo rápido */}
              {!busca.trim() && (
                <section className="rounded-2xl border border-line bg-surface p-6">
                  <p className="text-xs font-semibold text-accent">Em resumo</p>
                  <h2 className="mt-1 text-xl font-bold text-ink">
                    O essencial dos Termos de Uso em 30 segundos
                  </h2>
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <a
                      href="#termos-o-que-e"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Guia gratuito e informativo
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Reúne mapa, serviços e história de Assis Chateaubriand
                        como projeto educacional e comunitário.
                      </p>
                    </a>
                    <a
                      href="#termos-informacoes"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Confirme horários críticos
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Endereços e horários locais podem mudar. Em emergências
                        ou saúde, valide sempre com o local.
                      </p>
                    </a>
                    <a
                      href="#termos-conduta"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Avaliações reais e respeito
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Use estrelas e tags com honestidade. Spam, abuso ou
                        manipulação podem levar à remoção ou bloqueio.
                      </p>
                    </a>
                    <a
                      href="#termos-estabelecimentos"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Dono de um local listado?
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Se precisar corrigir nome, endereço, foto ou pedir a
                        retirada de um ponto, basta escrever para nós.
                      </p>
                    </a>
                  </div>
                </section>
              )}

              {/* Cláusula 01 */}
              {idsVisiveis.has("termos-o-que-e") && (
                <section
                  id="termos-o-que-e"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        01
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Sobre o Guia Assis e aceitação
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("termos-o-que-e")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    O <strong className="text-ink">Guia Assis</strong>{" "}
                    (guiaassis.vercel.app) é um guia digital gratuito
                    sobre Assis Chateaubriand (PR), desenvolvido como Projeto
                    Final de Curso (PFC) por estudantes de Informática. Ele
                    reúne mapa interativo, listagem de serviços, pontos de
                    interesse, história da cidade, sistema de favoritos e
                    avaliações, recursos de acessibilidade e o assistente
                    virtual <strong className="text-ink">IAssis</strong>.
                  </p>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    Ao navegar pelo site, criar uma conta ou entrar com o
                    Google, você concorda com estes Termos de Uso e com a nossa{" "}
                    <button
                      type="button"
                      onClick={() => trocarDocumento("privacidade", true)}
                      className="font-semibold text-accent underline underline-offset-2"
                    >
                      Política de Privacidade
                    </button>
                    . Se não concordar com algum ponto, você pode parar de usar
                    a plataforma ou excluir sua conta a qualquer momento.
                  </p>
                </section>
              )}

              {/* Cláusula 02 */}
              {idsVisiveis.has("termos-conta") && (
                <section
                  id="termos-conta"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        02
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Cadastro, conta e segurança
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("termos-conta")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    Você não precisa de conta para consultar o mapa, os serviços
                    ou a história da cidade. O cadastro só é necessário quando
                    você quiser <strong className="text-ink">salvar favoritos</strong>,{" "}
                    <strong className="text-ink">avaliar locais</strong> e
                    manter seu perfil personalizado.
                  </p>
                  <ul className="max-w-3xl list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-secondary">
                    <li>
                      <strong className="text-ink">Dados verdadeiros:</strong>{" "}
                      informe um nome e um e-mail válidos (no cadastro
                      tradicional, enviamos um código de 6 dígitos para
                      confirmar que o e-mail é seu).
                    </li>
                    <li>
                      <strong className="text-ink">Sua senha é pessoal:</strong>{" "}
                      guarde suas credenciais com cuidado. Ao trocar a senha,
                      encerramos automaticamente sessões antigas.
                    </li>
                    <li>
                      <strong className="text-ink">
                        Uso por menores de idade:
                      </strong>{" "}
                      se você tiver menos de 18 anos, use a plataforma com o
                      conhecimento e a orientação de seus pais ou responsáveis.
                    </li>
                    <li>
                      <strong className="text-ink">
                        Encerramento voluntário:
                      </strong>{" "}
                      você pode apagar sua conta definitivamente diretamente em{" "}
                      <Link
                        href="/perfil"
                        className="font-semibold text-accent underline underline-offset-2"
                      >
                        Meu Perfil
                      </Link>
                      .
                    </li>
                  </ul>
                </section>
              )}

              {/* Cláusula 03 */}
              {idsVisiveis.has("termos-conduta") && (
                <section
                  id="termos-conduta"
                  className="scroll-mt-24 space-y-5 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        03
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Regras de boa convivência e avaliações
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("termos-conduta")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    As avaliações (notas de 1 a 5 estrelas e tags da comunidade)
                    ajudam moradores e visitantes a escolher melhor onde ir.
                  </p>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-[var(--success)]/40 bg-page p-4">
                      <h3 className="text-sm font-bold text-ink">
                        O que esperamos de você
                      </h3>
                      <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink-secondary">
                        <li>
                          Avaliar locais que você realmente conhece ou visitou.
                        </li>
                        <li>
                          Atualizar ou remover sua avaliação no perfil se mudar
                          de ideia.
                        </li>
                        <li>
                          Usar foto de perfil adequada, sem conteúdo ofensivo ou
                          ilegal.
                        </li>
                        <li>
                          Avisar nossa equipe se notar algum erro no mapa ou nos
                          dados.
                        </li>
                      </ul>
                    </div>
                    <div className="rounded-xl border border-[var(--danger)]/40 bg-page p-4">
                      <h3 className="text-sm font-bold text-ink">
                        O que não é permitido
                      </h3>
                      <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink-secondary">
                        <li>
                          Criar contas falsas para inflar ou derrubar notas de
                          um local.
                        </li>
                        <li>
                          Usar robôs, scrapers ou disparo massivo de requisições.
                        </li>
                        <li>
                          Tentar invadir o painel administrativo ou explorar
                          falhas de segurança.
                        </li>
                        <li>
                          Enviar imagens impróprias, violentas ou de terceiros
                          sem permissão.
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-xl border border-line bg-page">
                    <button
                      type="button"
                      onClick={() => alternarAcordeao("mod-bloqueio")}
                      aria-expanded={Boolean(acordeoesAbertos["mod-bloqueio"])}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-ink"
                    >
                      <span>
                        <span className="mr-2 rounded bg-accent-soft px-2 py-0.5 text-xs text-accent">
                          Na prática
                        </span>
                        Como funciona a moderação e o bloqueio de contas?
                      </span>
                      <span className="text-xs text-ink-muted">
                        {acordeoesAbertos["mod-bloqueio"] ? "▲" : "▼"}
                      </span>
                    </button>
                    {acordeoesAbertos["mod-bloqueio"] && (
                      <div className="space-y-2 border-t border-line px-4 py-3 text-sm leading-relaxed text-ink-secondary">
                        <p>
                          Administradores autorizados podem remover avaliações
                          que violem estas regras, bloquear contas envolvidas em
                          abuso ou excluir cadastros fraudulentos. Quando uma
                          conta é bloqueada, o acesso é encerrado imediatamente
                          no servidor.
                        </p>
                        <p>
                          Acha que houve algum engano? Escreva para{" "}
                          <a
                            href={`mailto:${EMAIL_CONTATO}`}
                            className="font-semibold text-accent underline"
                          >
                            {EMAIL_CONTATO}
                          </a>{" "}
                          informando o e-mail da conta.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Cláusula 04 */}
              {idsVisiveis.has("termos-informacoes") && (
                <section
                  id="termos-informacoes"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        04
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Precisão das informações, rotas e IAssis
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("termos-informacoes")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    Mantemos o guia com cuidado, mas comércios trocam de
                    endereço, alteram horários ou encerram atividades sem aviso
                    prévio. Todas as informações do Guia Assis têm caráter{" "}
                    <strong className="text-ink">
                      estritamente informativo
                    </strong>
                    .
                  </p>
                  <div className="max-w-3xl rounded-xl border border-accent/40 bg-accent-soft p-4 text-sm leading-relaxed text-ink">
                    <strong>Serviços essenciais e emergências:</strong> para
                    hospitais, UBS, farmácias de plantão ou situações urgentes,
                    confirme sempre o funcionamento diretamente pelos canais
                    oficiais ou telefones de emergência antes de se deslocar.
                  </div>
                  <ul className="max-w-3xl list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-secondary">
                    <li>
                      <strong className="text-ink">Rotas externas:</strong> os
                      botões que abrem rotas no Google Maps ou no Waze levam
                      você para aplicativos de terceiros.
                    </li>
                    <li>
                      <strong className="text-ink">Chatbot IAssis:</strong> usa
                      inteligência artificial (Botpress) para dúvidas gerais
                      sobre a cidade. Respostas automatizadas podem conter
                      imprecisões — não confie nelas para decisões médicas,
                      jurídicas ou emergenciais, e evite enviar senhas ou
                      documentos no chat.
                    </li>
                  </ul>
                </section>
              )}

              {/* Cláusula 05 */}
              {idsVisiveis.has("termos-estabelecimentos") && (
                <section
                  id="termos-estabelecimentos"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        05
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Propriedade intelectual e estabelecimentos listados
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("termos-estabelecimentos")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    O visual, os textos autorais e a organização do Guia Assis
                    pertencem aos autores do projeto. Os dados cartográficos do
                    mapa pertencem aos colaboradores do{" "}
                    <strong className="text-ink">OpenStreetMap</strong>, e os
                    nomes, marcas e fachadas dos comércios pertencem aos seus
                    respectivos titulares. A presença de um estabelecimento não
                    representa parceria comercial ou patrocínio.
                  </p>

                  <div className="rounded-xl border border-line bg-page">
                    <button
                      type="button"
                      onClick={() => alternarAcordeao("comerciantes")}
                      aria-expanded={Boolean(acordeoesAbertos["comerciantes"])}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-ink"
                    >
                      <span>
                        <span className="mr-2 rounded bg-accent-soft px-2 py-0.5 text-xs text-accent">
                          Comerciantes
                        </span>
                        É responsável por um local listado e quer atualizar ou
                        remover?
                      </span>
                      <span className="text-xs text-ink-muted">
                        {acordeoesAbertos["comerciantes"] ? "▲" : "▼"}
                      </span>
                    </button>
                    {acordeoesAbertos["comerciantes"] && (
                      <div className="border-t border-line px-4 py-3 text-sm leading-relaxed text-ink-secondary">
                        Envie um e-mail para{" "}
                        <a
                          href={`mailto:${EMAIL_CONTATO}`}
                          className="font-semibold text-accent underline"
                        >
                          {EMAIL_CONTATO}
                        </a>{" "}
                        com o nome do estabelecimento e o que precisa ser
                        ajustado (endereço, categoria, foto ou remoção).
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Cláusula 06 */}
              {idsVisiveis.has("termos-disponibilidade") && (
                <section
                  id="termos-disponibilidade"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        06
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Disponibilidade, responsabilidade e atualizações
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("termos-disponibilidade")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    Como um projeto acadêmico hospedado em serviços em nuvem, o
                    Guia Assis é oferecido &ldquo;como está&rdquo;, podendo
                    passar por pausas temporárias para manutenção ou
                    instabilidades em serviços terceiros. Não nos
                    responsabilizamos por prejuízos indiretos decorrentes de
                    informações desatualizadas de terceiros ou indisponibilidade
                    momentânea. Estes Termos são regidos pelas leis da República
                    Federativa do Brasil.
                  </p>
                </section>
              )}

              {/* Transição para Privacidade */}
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold text-accent">
                    Próximo documento
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-ink">
                    Quer saber o que fazemos com seus dados?
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Veja na Política de Privacidade o que armazenamos e seus
                    direitos pela LGPD.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => trocarDocumento("privacidade", true)}
                  className="shrink-0 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover"
                >
                  Ler Política de Privacidade
                </button>
              </div>
            </article>
          )}

          {/* DOCUMENTO 2: POLÍTICA DE PRIVACIDADE */}
          {docAtual === "privacidade" && (
            <article
              id="doc-privacidade"
              role="tabpanel"
              aria-labelledby="tab-privacidade"
              className="space-y-10"
            >
              {/* Resumo rápido */}
              {!busca.trim() && (
                <section className="rounded-2xl border border-line bg-surface p-6">
                  <p className="text-xs font-semibold text-accent">Em resumo</p>
                  <h2 className="mt-1 text-xl font-bold text-ink">
                    Sua privacidade no Guia Assis, sem rodeios
                  </h2>
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <a
                      href="#priv-coleta"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Só o necessário para funcionar
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Sem criar conta, você usa quase tudo sem informar nenhum
                        dado pessoal.
                      </p>
                    </a>
                    <a
                      href="#priv-mapa-armazenamento"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Seu GPS fica só no seu aparelho
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Ao usar &ldquo;Perto de mim&rdquo;, sua localização
                        nunca é enviada nem salva nos nossos servidores.
                      </p>
                    </a>
                    <a
                      href="#priv-terceiros"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Nada de venda de dados
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Não vendemos cadastros nem exibimos anúncios
                        direcionados.
                      </p>
                    </a>
                    <a
                      href="#priv-direitos"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Controle total e exclusão direta
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Edite seu nome, remova sua foto ou apague a conta
                        inteira em poucos cliques no seu perfil.
                      </p>
                    </a>
                  </div>
                </section>
              )}

              {/* Cláusula 01 */}
              {idsVisiveis.has("priv-coleta") && (
                <section
                  id="priv-coleta"
                  className="scroll-mt-24 space-y-5 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        01
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Quais dados coletamos e por quê
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("priv-coleta")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    Tratamos seus dados em conformidade com a{" "}
                    <strong className="text-ink">
                      Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018)
                    </strong>
                    , coletando apenas o mínimo necessário para entregar os
                    recursos que você escolher usar.
                  </p>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="rounded bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                        Banco de dados
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-ink">
                        Conta tradicional
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Nome completo, data de nascimento, e-mail e senha
                        protegida com hash bcrypt.
                      </p>
                    </div>
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="rounded bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                        Banco de dados
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-ink">
                        Login com Google
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Identificador único da conta Google, e-mail verificado,
                        nome de exibição e link da foto de perfil.
                      </p>
                    </div>
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="rounded bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                        Banco + ImageKit
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-ink">
                        Perfil e interações
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Locais favoritados, avaliações (nota de 1 a 5 e tags) e
                        foto de perfil opcional otimizada em WebP.
                      </p>
                    </div>
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="rounded bg-subtle px-2 py-0.5 text-[11px] font-semibold text-ink">
                        Só no seu navegador
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-ink">
                        Localização e acessibilidade
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Preferência de tema, tamanho da fonte e coordenadas do
                        botão &ldquo;Perto de mim&rdquo;.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-line bg-page">
                    <button
                      type="button"
                      onClick={() => alternarAcordeao("ip-codigos")}
                      aria-expanded={Boolean(acordeoesAbertos["ip-codigos"])}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-ink"
                    >
                      <span>
                        <span className="mr-2 rounded bg-accent-soft px-2 py-0.5 text-xs text-accent">
                          Detalhes
                        </span>
                        O que acontece com o IP e os códigos de verificação?
                      </span>
                      <span className="text-xs text-ink-muted">
                        {acordeoesAbertos["ip-codigos"] ? "▲" : "▼"}
                      </span>
                    </button>
                    {acordeoesAbertos["ip-codigos"] && (
                      <div className="space-y-2 border-t border-line px-4 py-3 text-sm leading-relaxed text-ink-secondary">
                        <p>
                          <strong className="text-ink">
                            Códigos de 6 dígitos:
                          </strong>{" "}
                          expiram em 15 minutos, aceitam no máximo 5 tentativas
                          e ficam guardados com criptografia HMAC.
                        </p>
                        <p>
                          <strong className="text-ink">Endereço IP:</strong>{" "}
                          analisado temporariamente em memória pelos limitadores
                          de requisição contra spam. Apenas ações de
                          administradores ficam registradas na auditoria.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Cláusula 02 */}
              {idsVisiveis.has("priv-uso") && (
                <section
                  id="priv-uso"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        02
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Para que usamos essas informações
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("priv-uso")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <ul className="max-w-3xl list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-secondary">
                    <li>
                      <strong className="text-ink">
                        Autenticação e sessão:
                      </strong>{" "}
                      confirmar sua identidade no cadastro, login e recuperação
                      de senha.
                    </li>
                    <li>
                      <strong className="text-ink">Personalização:</strong>{" "}
                      exibir sua foto no cabeçalho, guardar favoritos e vincular
                      avaliações.
                    </li>
                    <li>
                      <strong className="text-ink">
                        Comunidade transparente:
                      </strong>{" "}
                      exibir seu nome e foto junto às avaliações publicadas.
                    </li>
                    <li>
                      <strong className="text-ink">
                        E-mails transacionais:
                      </strong>{" "}
                      enviados apenas no cadastro ou na redefinição de senha —
                      sem spam.
                    </li>
                    <li>
                      <strong className="text-ink">
                        Proteção contra abusos:
                      </strong>{" "}
                      prevenir força bruta e requisições automatizadas
                      excessivas.
                    </li>
                  </ul>
                </section>
              )}

              {/* Cláusula 03 */}
              {idsVisiveis.has("priv-mapa-armazenamento") && (
                <section
                  id="priv-mapa-armazenamento"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        03
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Geolocalização, armazenamento local e cookies
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("priv-mapa-armazenamento")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    <strong className="text-ink">
                      Localização no mapa (GPS):
                    </strong>{" "}
                    totalmente opcional e usada apenas no seu aparelho para
                    calcular distâncias — nunca enviada nem gravada em
                    servidores.
                  </p>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    <strong className="text-ink">
                      Cookies e armazenamento local:
                    </strong>{" "}
                    não usamos cookies de rastreamento ou publicidade — apenas
                    cookies essenciais de autenticação protegidos (
                    <code className="font-mono text-xs text-ink">HttpOnly</code>
                    ) para manter sua sessão segura.
                  </p>

                  <div className="rounded-xl border border-line bg-page">
                    <button
                      type="button"
                      onClick={() => alternarAcordeao("armazenamento-local")}
                      aria-expanded={Boolean(
                        acordeoesAbertos["armazenamento-local"],
                      )}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-ink"
                    >
                      <span>
                        <span className="mr-2 rounded bg-accent-soft px-2 py-0.5 text-xs text-accent">
                          Transparência
                        </span>
                        Ver lista exata do que salvamos no seu navegador
                      </span>
                      <span className="text-xs text-ink-muted">
                        {acordeoesAbertos["armazenamento-local"] ? "▲" : "▼"}
                      </span>
                    </button>
                    {acordeoesAbertos["armazenamento-local"] && (
                      <div className="space-y-2 border-t border-line px-4 py-3 text-sm leading-relaxed text-ink-secondary">
                        <ul className="list-disc space-y-1.5 pl-5">
                          <li>
                            <code className="font-mono text-xs text-ink">
                              tema
                            </code>{" "}
                            e{" "}
                            <code className="font-mono text-xs text-ink">
                              tamanhoFonte
                            </code>{" "}
                            (localStorage) — preservam suas escolhas de
                            acessibilidade.
                          </li>
                          <li>
                            <code className="font-mono text-xs text-ink">
                              access_token
                            </code>{" "}
                            e{" "}
                            <code className="font-mono text-xs text-ink">
                              refresh_token
                            </code>{" "}
                            (cookies essenciais{" "}
                            <code className="font-mono text-xs text-ink">
                              HttpOnly
                            </code>
                            ) — autenticam e renovam sua sessão com segurança,
                            sem exposição ao JavaScript do navegador (não
                            salvamos tokens no{" "}
                            <code className="font-mono text-xs text-ink">
                              localStorage
                            </code>
                            ).
                          </li>
                          <li>
                            <code className="font-mono text-xs text-ink">
                              emailPendente
                            </code>{" "}
                            e{" "}
                            <code className="font-mono text-xs text-ink">
                              emailRecuperacao
                            </code>{" "}
                            (sessionStorage) — usados temporariamente na etapa
                            do código de 6 dígitos.
                          </li>
                        </ul>
                        <p className="text-xs text-ink-muted">
                          Serviços terceiros integrados (Google Tradutor, Login
                          com Google e Botpress) podem definir seus próprios
                          cookies quando carregados.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Cláusula 04 */}
              {idsVisiveis.has("priv-terceiros") && (
                <section
                  id="priv-terceiros"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        04
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Serviços externos utilizados pelo site
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("priv-terceiros")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      [
                        "Google OAuth",
                        'Autenticação rápida ao escolher "Entrar com o Google".',
                      ],
                      [
                        "Brevo",
                        "Envio dos e-mails com código de verificação e recuperação.",
                      ],
                      [
                        "ImageKit",
                        "Hospedagem otimizada da foto de perfil e fotos dos locais.",
                      ],
                      [
                        "OpenStreetMap / Leaflet",
                        "Carregamento dos blocos visuais do mapa interativo.",
                      ],
                      [
                        "Botpress (IAssis)",
                        "Processa mensagens enviadas no chatbot da página inicial.",
                      ],
                      [
                        "VLibras e Google Tradutor",
                        "Recursos opcionais de tradução para Libras e idiomas.",
                      ],
                    ].map(([nome, desc]) => (
                      <div
                        key={nome}
                        className="rounded-xl border border-line bg-page p-3.5"
                      >
                        <strong className="block text-sm text-ink">
                          {nome}
                        </strong>
                        <span className="mt-1 block text-xs leading-relaxed text-ink-secondary">
                          {desc}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Cláusula 05 */}
              {idsVisiveis.has("priv-seguranca") && (
                <section
                  id="priv-seguranca"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        05
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Como protegemos e por quanto tempo guardamos
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("priv-seguranca")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    Aplicamos boas práticas de segurança: HTTPS e SSL no banco,
                    senhas com hash bcrypt, autenticação por access token de
                    curta duração e refresh token com rotação armazenados em
                    cookies{" "}
                    <code className="font-mono text-xs text-ink">HttpOnly</code>{" "}
                    e controle de revogação (invalida sessões antigas após
                    logout, troca de senha ou bloqueio), Helmet, CORS restrito e
                    reprocessamento de imagens com Sharp (removendo metadados
                    extras).
                  </p>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    Seus dados permanecem armazenados enquanto sua conta estiver
                    ativa. Ao excluir sua conta, apagamos definitivamente
                    cadastro, favoritos, avaliações, códigos e foto de perfil.
                  </p>
                </section>
              )}

              {/* Cláusula 06 */}
              {idsVisiveis.has("priv-direitos") && (
                <section
                  id="priv-direitos"
                  className="scroll-mt-24 space-y-5 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        06
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Seus direitos pela LGPD e como exercê-los
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("priv-direitos")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="text-[11px] font-semibold text-accent">
                        Autoatendimento
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-ink">
                        Editar nome ou trocar foto
                      </h3>
                      <p className="mt-1 text-xs text-ink-secondary">
                        Altere seu nome, suba uma nova foto ou remova a atual.
                      </p>
                      <Link
                        href="/perfil"
                        className="mt-3 inline-block text-xs font-semibold text-accent hover:underline"
                      >
                        Abrir Meu Perfil
                      </Link>
                    </div>
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="text-[11px] font-semibold text-accent">
                        Autoatendimento
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-ink">
                        Gerenciar avaliações e favoritos
                      </h3>
                      <p className="mt-1 text-xs text-ink-secondary">
                        Consulte, edite ou apague avaliações e locais salvos.
                      </p>
                      <Link
                        href="/perfil"
                        className="mt-3 inline-block text-xs font-semibold text-accent hover:underline"
                      >
                        Ver minhas atividades
                      </Link>
                    </div>
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="text-[11px] font-semibold text-accent">
                        Autoatendimento
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-ink">
                        Excluir conta permanentemente
                      </h3>
                      <p className="mt-1 text-xs text-ink-secondary">
                        Remove perfil, foto, favoritos e avaliações após
                        confirmação.
                      </p>
                      <Link
                        href="/perfil"
                        className="mt-3 inline-block text-xs font-semibold text-accent hover:underline"
                      >
                        Ir para Configurações
                      </Link>
                    </div>
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="text-[11px] font-semibold text-accent">
                        Atendimento direto
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-ink">
                        Outras solicitações LGPD
                      </h3>
                      <p className="mt-1 text-xs text-ink-secondary">
                        Precisa de cópia dos dados ou ajuda com a conta?
                      </p>
                      <a
                        href={`mailto:${EMAIL_CONTATO}?subject=Privacidade%20e%20LGPD%20-%20Guia%20Assis`}
                        className="mt-3 inline-block text-xs font-semibold text-accent hover:underline"
                      >
                        Enviar e-mail
                      </a>
                    </div>
                  </div>

                  <div className="rounded-xl border border-line bg-page">
                    <button
                      type="button"
                      onClick={() => alternarAcordeao("responsaveis-lgpd")}
                      aria-expanded={Boolean(
                        acordeoesAbertos["responsaveis-lgpd"],
                      )}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-ink"
                    >
                      <span>
                        <span className="mr-2 rounded bg-accent-soft px-2 py-0.5 text-xs text-accent">
                          Responsáveis
                        </span>
                        Quem responde pela privacidade do Guia Assis?
                      </span>
                      <span className="text-xs text-ink-muted">
                        {acordeoesAbertos["responsaveis-lgpd"] ? "▲" : "▼"}
                      </span>
                    </button>
                    {acordeoesAbertos["responsaveis-lgpd"] && (
                      <div className="border-t border-line px-4 py-3 text-sm leading-relaxed text-ink-secondary">
                        A equipe desenvolvedora do Guia Assis atua como
                        controladora e canal de atendimento para assuntos de
                        privacidade. Pedidos enviados para{" "}
                        <a
                          href={`mailto:${EMAIL_CONTATO}`}
                          className="font-semibold text-accent underline"
                        >
                          {EMAIL_CONTATO}
                        </a>{" "}
                        são respondidos respeitando os prazos da LGPD.
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Transição para Termos */}
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold text-accent">
                    Outro documento
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-ink">
                    Ainda não viu os Termos de Uso?
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Confira as regras das avaliações, do mapa, do IAssis e como
                    solicitar ajustes em locais cadastrados.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => trocarDocumento("termos", true)}
                  className="shrink-0 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover"
                >
                  Ler Termos de Uso
                </button>
              </div>
            </article>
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
