"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useToast } from "@/contexts/ToastContext";
import {
  CONTATOS_EMERGENCIA,
  CONTATOS_ORGAOS_PUBLICOS,
  CONTATOS_SAUDE,
  CONTATOS_SERVICOS_ESSENCIAIS,
  FERIADOS_MUNICIPAIS,
  SERVICOS_DIGITAIS_OFICIAIS,
  type ContatoUtilidade,
} from "@/data/assisChateaubriand";

type FiltroGrupo = "todos" | "emergencia" | "saude" | "orgaos" | "servicos";

const SECOES: {
  id: Exclude<FiltroGrupo, "todos">;
  titulo: string;
  descricao: string;
  itens: ContatoUtilidade[];
}[] = [
  {
    id: "emergencia",
    titulo: "Emergência e Segurança",
    descricao:
      "Atendimento imediato para urgências médicas, incêndios, ocorrências policiais e defesa civil.",
    itens: CONTATOS_EMERGENCIA,
  },
  {
    id: "saude",
    titulo: "Saúde, Hospitais e UBSs",
    descricao:
      "Hospitais de referência e Unidades Básicas de Saúde (CNES/rede municipal) em Assis Chateaubriand.",
    itens: CONTATOS_SAUDE,
  },
  {
    id: "orgaos",
    titulo: "Órgãos Públicos e Educação",
    descricao:
      "Prefeitura, Câmara Municipal, Conselho Tutelar, Fórum da Comarca e campus do IFPR.",
    itens: CONTATOS_ORGAOS_PUBLICOS,
  },
  {
    id: "servicos",
    titulo: "Água, Energia, Transporte e Correios",
    descricao:
      "Concessionárias essenciais, rodoviária municipal e agência central dos Correios.",
    itens: CONTATOS_SERVICOS_ESSENCIAIS,
  },
];

const ATALHOS_EMERGENCIA = CONTATOS_EMERGENCIA.slice(0, 4);

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function UtilidadePublicaClient() {
  const { mostrarAlerta } = useToast();
  const [busca, setBusca] = useState("");
  const [grupoAtivo, setGrupoAtivo] = useState<FiltroGrupo>("todos");
  const [copiadoId, setCopiadoId] = useState<string | null>(null);

  const secoesFiltradas = useMemo(() => {
    const termo = normalizar(busca.trim());

    return SECOES.filter(
      (secao) => grupoAtivo === "todos" || secao.id === grupoAtivo,
    )
      .map((secao) => {
        if (!termo) return secao;
        const itens = secao.itens.filter((item) => {
          const texto = [
            item.nome,
            item.telefoneExibicao,
            item.endereco || "",
            item.observacao,
            ...item.palavrasChave,
          ]
            .map(normalizar)
            .join(" ");
          return texto.includes(termo);
        });
        return { ...secao, itens };
      })
      .filter((secao) => secao.itens.length > 0);
  }, [busca, grupoAtivo]);

  const totalResultados = useMemo(
    () => secoesFiltradas.reduce((acc, s) => acc + s.itens.length, 0),
    [secoesFiltradas],
  );

  async function copiarNumero(item: ContatoUtilidade) {
    try {
      await navigator.clipboard.writeText(item.telefoneExibicao);
      setCopiadoId(item.id);
      mostrarAlerta(
        `Número ${item.telefoneExibicao} (${item.nome}) copiado.`,
        "sucesso",
        2500,
      );
      window.setTimeout(() => {
        setCopiadoId((atual) => (atual === item.id ? null : atual));
      }, 2200);
    } catch {
      mostrarAlerta(
        "Não foi possível copiar automaticamente. Toque em Ligar ou selecione o número.",
        "info",
        3200,
      );
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Cabeçalho direto e funcional */}
      <header className="anim-hero-1 border-b border-line pb-8">
        <p className="text-sm font-semibold text-accent">
          Utilidade pública · Assis Chateaubriand, PR
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              Telefones úteis e serviços públicos
            </h1>
            <p className="mt-3 text-base leading-relaxed text-ink-secondary">
              Contatos verificados de emergência, saúde, órgãos municipais,
              concessionárias e portais oficiais para moradores e visitantes.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/mapa"
              className="btn-sutil inline-flex min-h-[42px] items-center justify-center rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
            >
              Ver locais no mapa
            </Link>
            <Link
              href="/cidade"
              className="btn-sutil inline-flex min-h-[42px] items-center justify-center rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
            >
              Conheça Assis
            </Link>
          </div>
        </div>
      </header>

      {/* Faixa de discagem imediata de emergência */}
      <section
        aria-labelledby="titulo-emergencia-imediata"
        className="anim-hero-2 mt-8 rounded-2xl border border-danger/35 bg-danger-soft/55 p-5 sm:p-6"
      >
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-danger text-danger-contrast"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </span>
            <div>
              <h2
                id="titulo-emergencia-imediata"
                className="text-base font-bold text-ink sm:text-lg"
              >
                Emergência 24 horas — discagem rápida
              </h2>
              <p className="text-xs text-ink-secondary">
                Toque em qualquer número para iniciar a chamada diretamente no
                celular.
              </p>
            </div>
          </div>
          <span className="mt-2 inline-flex w-fit items-center rounded-full border border-danger/30 bg-surface px-3 py-1 text-xs font-semibold text-danger sm:mt-0">
            Atendimento gratuito
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {ATALHOS_EMERGENCIA.map((item) => (
            <a
              key={item.id}
              href={item.telefoneHref}
              className="group flex min-h-[76px] flex-col justify-between rounded-xl border border-line bg-surface p-3.5 transition-all hover:border-danger hover:bg-subtle/60"
            >
              <span className="text-xs font-semibold text-ink-secondary">
                {item.nome.split("—")[0].trim()}
              </span>
              <span className="mt-1 flex items-baseline justify-between gap-2">
                <span className="font-display text-2xl font-extrabold tracking-tight text-danger sm:text-3xl">
                  {item.telefoneExibicao}
                </span>
                <span className="text-xs font-semibold text-accent group-hover:underline">
                  Ligar
                </span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Busca instantânea + filtros por grupo */}
      <section
        aria-label="Filtrar telefones e serviços"
        className="mt-8 flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-5"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <label htmlFor="busca-utilidade" className="sr-only">
              Buscar telefone, órgão ou serviço público
            </label>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              id="busca-utilidade"
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por serviço, órgão ou problema (ex.: falta de luz, UBS, prefeitura, rodoviária)..."
              className="min-h-[46px] w-full rounded-xl border border-line bg-page py-2.5 pr-4 pl-10 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
          </div>

          <p
            role="status"
            aria-live="polite"
            className="shrink-0 text-xs font-medium text-ink-muted"
          >
            {totalResultados}{" "}
            {totalResultados === 1
              ? "contato encontrado"
              : "contatos encontrados"}
          </p>
        </div>

        <div
          role="group"
          aria-label="Filtrar por categoria"
          className="flex flex-wrap gap-2"
        >
          {(
            [
              { id: "todos", label: "Todos os setores" },
              { id: "emergencia", label: "Emergência e Segurança" },
              { id: "saude", label: "Saúde e UBSs" },
              { id: "orgaos", label: "Órgãos Públicos" },
              { id: "servicos", label: "Água, Luz e Transporte" },
            ] as const
          ).map((aba) => {
            const ativa = grupoAtivo === aba.id;
            return (
              <button
                key={aba.id}
                type="button"
                aria-pressed={ativa}
                onClick={() => setGrupoAtivo(aba.id)}
                className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  ativa
                    ? "bg-accent text-accent-contrast"
                    : "border border-line bg-page text-ink-secondary hover:border-accent hover:text-ink"
                }`}
              >
                {aba.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Diretório principal + coluna complementar */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-8">
          {secoesFiltradas.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center">
              <h2 className="text-lg font-bold text-ink">
                Nenhum contato corresponde à sua busca
              </h2>
              <p className="mt-2 text-sm text-ink-secondary">
                Tente buscar por termos simples como &ldquo;hospital&rdquo;,
                &ldquo;Copel&rdquo;, &ldquo;Sanepar&rdquo;, &ldquo;UBS&rdquo; ou
                limpe os filtros.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBusca("");
                  setGrupoAtivo("todos");
                }}
                className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
              >
                Mostrar todos os contatos
              </button>
            </div>
          ) : (
            secoesFiltradas.map((secao) => (
              <section
                key={secao.id}
                id={secao.id}
                aria-labelledby={`titulo-secao-${secao.id}`}
                className="scroll-mt-24"
              >
                <div className="mb-4">
                  <h2
                    id={`titulo-secao-${secao.id}`}
                    className="text-xl font-bold tracking-tight text-ink sm:text-2xl"
                  >
                    {secao.titulo}
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    {secao.descricao}
                  </p>
                </div>

                <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                  {secao.itens.map((item) => {
                    const copiado = copiadoId === item.id;
                    return (
                      <li
                        key={item.id}
                        className="flex flex-col gap-4 p-5 transition-colors hover:bg-subtle/40 sm:flex-row sm:items-start sm:justify-between"
                      >
                        <div className="min-w-0 max-w-xl space-y-1.5">
                          <h3 className="text-base font-bold text-ink">
                            {item.nome}
                          </h3>
                          <p className="text-sm leading-relaxed text-ink-secondary">
                            {item.observacao}
                          </p>
                          {item.endereco && (
                            <p className="text-xs font-medium text-ink-muted">
                              Endereço: {item.endereco}
                            </p>
                          )}
                          {item.telefoneSecundario && (
                            <p className="text-xs text-ink-muted">
                              {item.telefoneSecundario.rotulo}:{" "}
                              <a
                                href={item.telefoneSecundario.href}
                                target={
                                  item.telefoneSecundario.href.startsWith("http")
                                    ? "_blank"
                                    : undefined
                                }
                                rel={
                                  item.telefoneSecundario.href.startsWith("http")
                                    ? "noopener noreferrer"
                                    : undefined
                                }
                                className="font-semibold text-accent hover:underline"
                              >
                                {item.telefoneSecundario.exibicao}
                              </a>
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                          <a
                            href={item.telefoneHref}
                            className="btn-moderno inline-flex min-h-[40px] items-center justify-center rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
                          >
                            Ligar {item.telefoneExibicao}
                          </a>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => copiarNumero(item)}
                              aria-label={`Copiar telefone de ${item.nome}`}
                              className="btn-sutil inline-flex min-h-[36px] items-center justify-center rounded-lg border border-line bg-page px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                            >
                              {copiado ? "Copiado" : "Copiar"}
                            </button>
                            {item.siteUrl && (
                              <a
                                href={item.siteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-sutil inline-flex min-h-[36px] items-center justify-center rounded-lg border border-line bg-page px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                              >
                                Site oficial
                              </a>
                            )}
                            {item.buscaGuia && (
                              <Link
                                href={`/servicos?q=${encodeURIComponent(item.buscaGuia)}`}
                                className="btn-sutil inline-flex min-h-[36px] items-center justify-center rounded-lg border border-line bg-page px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                              >
                                Ver no guia
                              </Link>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}
        </div>

        {/* Coluna lateral: Portais oficiais, alertas e feriados municipais */}
        <aside className="space-y-6 lg:col-span-4">
          <section
            aria-labelledby="titulo-portais-oficiais"
            className="rounded-2xl border border-line bg-surface p-6"
          >
            <h2
              id="titulo-portais-oficiais"
              className="text-lg font-bold tracking-tight text-ink"
            >
              Serviços digitais oficiais
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Acesse diretamente os canais oficiais sem intermediários.
            </p>
            <ul className="mt-4 divide-y divide-line">
              {SERVICOS_DIGITAIS_OFICIAIS.map((servico) => (
                <li key={servico.url} className="py-3.5 first:pt-0 last:pb-0">
                  <a
                    href={servico.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-ink transition-colors group-hover:text-accent">
                        {servico.nome}
                      </span>
                      <span className="text-xs font-medium text-accent">
                        Abrir
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-ink-secondary">
                      {servico.descricao}
                    </p>
                    <span className="block text-[11px] font-medium text-ink-muted">
                      {servico.orgao}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="titulo-feriados-municipais"
            className="rounded-2xl border border-line bg-surface p-6"
          >
            <h2
              id="titulo-feriados-municipais"
              className="text-lg font-bold tracking-tight text-ink"
            >
              Feriados municipais
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Além dos feriados nacionais, Assis Chateaubriand observa duas
              datas oficiais próprias:
            </p>
            <dl className="mt-4 space-y-4">
              {FERIADOS_MUNICIPAIS.map((feriado) => (
                <div
                  key={feriado.data}
                  className="rounded-xl border border-line bg-page p-4"
                >
                  <dt className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-bold text-ink">
                      {feriado.nome}
                    </span>
                    <span className="shrink-0 rounded-md bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">
                      {feriado.data}
                    </span>
                  </dt>
                  <dd className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    {feriado.descricao}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section
            aria-labelledby="titulo-alerta-defesa-civil"
            className="rounded-2xl border border-line bg-subtle/60 p-6"
          >
            <h2
              id="titulo-alerta-defesa-civil"
              className="text-base font-bold text-ink"
            >
              Alertas de tempestade por SMS
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              A Defesa Civil do Paraná envia avisos gratuitos sobre temporais,
              ventos fortes e alagamentos. Basta enviar uma mensagem SMS com o
              CEP de Assis Chateaubriand (<strong>85935-000</strong>) para o
              número <strong>40199</strong>.
            </p>
          </section>

          <div className="rounded-2xl border border-line bg-surface p-5 text-xs leading-relaxed text-ink-muted">
            <p className="font-semibold text-ink">
              Notou algum telefone alterado?
            </p>
            <p className="mt-1">
              Os dados são conferidos em fontes oficiais (Prefeitura, CNES,
              Copel, Sanepar e órgãos estaduais). Se algum número mudar, avise a
              equipe por{" "}
              <a
                href="mailto:guia.assis.pr@gmail.com?subject=Atualiza%C3%A7%C3%A3o%20de%20telefone%20-%20Utilidade%20P%C3%BAblica"
                className="font-semibold text-accent hover:underline"
              >
                guia.assis.pr@gmail.com
              </a>
              .
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
