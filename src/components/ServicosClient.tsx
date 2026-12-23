"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { BadgeCategoria } from "@/components/BadgeCategoria";
import { ModalSugestaoPonto } from "@/components/ModalSugestaoPonto";
import { ScrollReveal } from "@/components/ScrollReveal";
import { useAuth } from "@/contexts/AuthContext";
import { listarPontos } from "@/lib/api";
import { urlImagemPonto } from "@/lib/imagens";
import { ICONES_SVG, obterMetaCategoria } from "@/lib/mapaUtils";
import { textoOpcionalLimpo } from "@/lib/pontoUtils";
import type { Ponto } from "@/types";

type Ordenacao = "nota" | "nome" | "avaliacoes";

interface ServicosClientProps {
  pontosIniciais: Ponto[];
  erroInicial?: boolean;
}

function removerAcentos(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function extrairTags(tags?: string | null): string[] {
  if (!tags) return [];
  return [
    ...new Set(
      tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    ),
  ].slice(0, 3);
}

function CardPonto({
  ponto,
  indice,
  favoritado,
  aoAlternarFavorito,
}: {
  ponto: Ponto;
  indice: number;
  favoritado: boolean;
  aoAlternarFavorito: (id: number) => void;
}) {
  const [srcImagem, setSrcImagem] = useState(() => urlImagemPonto(ponto.imagem));
  const [imagemCarregada, setImagemCarregada] = useState(false);
  const [animarCoracao, setAnimarCoracao] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, ativo: false });

  const mediaNota = Number(ponto.media_nota) || 0;
  const totalAvaliacoes = Number(ponto.total_avaliacoes) || 0;
  const tags = extrairTags(ponto.tags);
  const bairroLimpo = textoOpcionalLimpo(ponto.bairro);
  const subcategoriaLimpa = textoOpcionalLimpo(ponto.subcategoria);
  const temTelefoneOuZap = Boolean(
    textoOpcionalLimpo(ponto.telefone) || textoOpcionalLimpo(ponto.whatsapp),
  );

  function aoMoverMouse(e: React.MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      ativo: true,
    });
  }

  function aoClicarFavorito() {
    setAnimarCoracao(true);
    window.setTimeout(() => setAnimarCoracao(false), 450);
    aoAlternarFavorito(ponto.id);
  }

  return (
    <ScrollReveal direcao="up" delayMs={(indice % 3) * 65} className="h-full">
      <article
        onMouseMove={aoMoverMouse}
        onMouseLeave={() => setSpotlight((s) => ({ ...s, ativo: false }))}
        className="card-moderno group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface hover:border-accent/65"
      >
        {/* Spotlight radial seguindo o cursor (estilo Stripe / Linear / Vercel) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            opacity: spotlight.ativo ? 1 : 0,
            background: `radial-gradient(320px circle at ${spotlight.x}px ${spotlight.y}px, rgba(37, 99, 235, 0.11), transparent 65%)`,
          }}
        />

        <div className="relative aspect-[16/10] w-full overflow-hidden bg-subtle">
          {!imagemCarregada && (
            <div
              aria-hidden="true"
              className="skeleton-shimmer absolute inset-0"
            />
          )}
          <Image
            src={srcImagem}
            alt={ponto.nome}
            fill
            priority={indice < 3}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onLoad={() => setImagemCarregada(true)}
            onError={() => {
              setSrcImagem("/imagens/placeholder.png");
              setImagemCarregada(true);
            }}
            className={`object-cover transition-all duration-500 ease-out group-hover:scale-105 ${
              imagemCarregada ? "opacity-100" : "opacity-0"
            }`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
          <BadgeCategoria
            categoria={ponto.categoria_nome}
            rotulo={ponto.categoria_nome || "Geral"}
            variante="overlay"
            className="absolute top-3 left-3 z-20 transition-transform duration-300 group-hover:translate-x-0.5"
          />
          <button
            type="button"
            onClick={aoClicarFavorito}
            aria-pressed={favoritado}
            aria-label={
              favoritado
                ? `Remover ${ponto.nome} dos favoritos`
                : `Salvar ${ponto.nome} nos favoritos`
            }
            title={favoritado ? "Remover dos favoritos" : "Salvar nos favoritos"}
            className={`absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition-all duration-200 hover:scale-110 active:scale-90 ${
              animarCoracao ? "anim-heart-pop" : ""
            } ${
              favoritado
                ? "border-rose-500 bg-rose-600 text-white"
                : "border-line bg-surface/90 text-ink hover:border-accent hover:text-accent"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill={favoritado ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
          </button>
        </div>

        <div className="relative z-20 flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg font-bold leading-snug text-ink">
              <Link
                href={`/servicos/${ponto.id}`}
                className="transition-colors group-hover:text-accent hover:underline"
              >
                {ponto.nome}
              </Link>
            </h2>
            <div
              aria-label={`Nota média ${mediaNota.toFixed(1)} de 5 com ${totalAvaliacoes} avaliações`}
              className="flex shrink-0 items-center gap-1 rounded-lg bg-subtle px-2 py-1 text-xs font-semibold text-ink transition-transform duration-200 group-hover:scale-105"
            >
              <span aria-hidden="true" className="text-amber-500">
                ★
              </span>
              <span>{mediaNota.toFixed(1)}</span>
              <span className="font-normal text-ink-muted">
                ({totalAvaliacoes})
              </span>
            </div>
          </div>

          <p className="mt-2 text-xs text-ink-muted">
            {bairroLimpo &&
            !ponto.endereco.toLowerCase().includes(bairroLimpo.toLowerCase())
              ? `${ponto.endereco} · ${bairroLimpo}`
              : ponto.endereco}
          </p>

          {(subcategoriaLimpa || temTelefoneOuZap) && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {subcategoriaLimpa && (
                <span className="max-w-full truncate whitespace-nowrap rounded-full border border-line bg-page px-2 py-0.5 text-[11px] font-semibold text-ink-secondary">
                  {subcategoriaLimpa}
                </span>
              )}
              {temTelefoneOuZap && (
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">
                  Contato direto
                </span>
              )}
            </div>
          )}

          {ponto.descricao && (
            <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
              {ponto.descricao}
            </p>
          )}

          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.length > 0 ? (
              tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent transition-transform duration-200 hover:-translate-y-0.5"
                >
                  {tag}
                </span>
              ))
            ) : (
              <span className="rounded-md bg-subtle px-2 py-0.5 text-[11px] text-ink-muted">
                Sem observações ainda
              </span>
            )}
          </div>

          <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-4">
            <Link
              href={`/servicos/${ponto.id}`}
              className="btn-moderno group/btn inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
            >
              <span>Ver detalhes e avaliar</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover/btn:translate-x-1"
              >
                →
              </span>
            </Link>
            <Link
              href={`/mapa?ponto=${ponto.id}`}
              className="btn-sutil rounded-xl border border-line bg-page px-3 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
            >
              No mapa
            </Link>
          </div>
        </div>
      </article>
    </ScrollReveal>
  );
}

export function ServicosClient({
  pontosIniciais,
  erroInicial = false,
}: ServicosClientProps) {
  const searchParams = useSearchParams();
  const chaveUrl = `${searchParams.get("q") ?? ""}|${searchParams.get("categoria") ?? ""}|${searchParams.get("bairro") ?? ""}|${searchParams.get("subcategoria") ?? ""}`;
  const { favoritosIds, alternarFavorito } = useAuth();
  const [pontos, setPontos] = useState<Ponto[]>(pontosIniciais);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(erroInicial);
  const [ultimaChaveUrl, setUltimaChaveUrl] = useState(chaveUrl);
  const [busca, setBusca] = useState(() => searchParams.get("q") || "");
  const [categoriaAtiva, setCategoriaAtiva] = useState(() => {
    const cat = searchParams.get("categoria");
    return cat ? removerAcentos(cat.trim()) : "todos";
  });
  const [bairroAtivo, setBairroAtivo] = useState(() => {
    const b = searchParams.get("bairro");
    return b ? removerAcentos(b.trim()) : "todos";
  });
  const [subcategoriaAtiva, setSubcategoriaAtiva] = useState(() => {
    const sub = searchParams.get("subcategoria");
    return sub ? removerAcentos(sub.trim()) : "todos";
  });
  const [ordenacao, setOrdenacao] = useState<Ordenacao>("nota");
  const [modalSugestaoAberto, setModalSugestaoAberto] = useState(false);

  if (chaveUrl !== ultimaChaveUrl) {
    setUltimaChaveUrl(chaveUrl);
    const qUrl = searchParams.get("q");
    const catUrl = searchParams.get("categoria");
    const bairroUrl = searchParams.get("bairro");
    const subUrl = searchParams.get("subcategoria");
    setBusca(qUrl ?? "");
    setCategoriaAtiva(
      catUrl ? removerAcentos(catUrl.trim()) || "todos" : "todos",
    );
    setBairroAtivo(
      bairroUrl ? removerAcentos(bairroUrl.trim()) || "todos" : "todos",
    );
    setSubcategoriaAtiva(
      subUrl ? removerAcentos(subUrl.trim()) || "todos" : "todos",
    );
  }

  const categorias = useMemo(() => {
    const mapa = new Map<string, { rotulo: string; qtd: number }>();
    for (const p of pontos) {
      if (p.categoria_nome) {
        const chave = removerAcentos(p.categoria_nome.trim());
        const atual = mapa.get(chave);
        if (atual) {
          atual.qtd += 1;
        } else {
          mapa.set(chave, { rotulo: p.categoria_nome.trim(), qtd: 1 });
        }
      }
    }
    return Array.from(mapa.entries()).sort((a, b) =>
      a[1].rotulo.localeCompare(b[1].rotulo, "pt-BR"),
    );
  }, [pontos]);

  const bairrosDisponiveis = useMemo(() => {
    const mapa = new Map<string, { rotulo: string; qtd: number }>();
    for (const p of pontos) {
      const b = textoOpcionalLimpo(p.bairro);
      if (!b) continue;
      const chave = removerAcentos(b);
      const atual = mapa.get(chave);
      if (atual) {
        atual.qtd += 1;
      } else {
        mapa.set(chave, { rotulo: b, qtd: 1 });
      }
    }
    return Array.from(mapa.entries()).sort((a, b) =>
      a[1].rotulo.localeCompare(b[1].rotulo, "pt-BR"),
    );
  }, [pontos]);

  const subcategoriasDisponiveis = useMemo(() => {
    const mapa = new Map<string, { rotulo: string; qtd: number }>();
    for (const p of pontos) {
      if (categoriaAtiva === "favoritos") {
        if (!favoritosIds.has(Number(p.id))) continue;
      } else if (categoriaAtiva !== "todos") {
        if (removerAcentos((p.categoria_nome || "").trim()) !== categoriaAtiva) {
          continue;
        }
      }
      const sub = textoOpcionalLimpo(p.subcategoria);
      if (!sub) continue;
      const chave = removerAcentos(sub);
      const atual = mapa.get(chave);
      if (atual) {
        atual.qtd += 1;
      } else {
        mapa.set(chave, { rotulo: sub, qtd: 1 });
      }
    }
    return Array.from(mapa.entries()).sort((a, b) =>
      a[1].rotulo.localeCompare(b[1].rotulo, "pt-BR"),
    );
  }, [categoriaAtiva, favoritosIds, pontos]);

  const nomesCategorias = useMemo(
    () => categorias.map(([, info]) => info.rotulo),
    [categorias],
  );

  const pontosFiltrados = useMemo(() => {
    const termo = removerAcentos(busca.trim());

    const filtrados = pontos.filter((ponto) => {
      if (categoriaAtiva === "favoritos") {
        if (!favoritosIds.has(Number(ponto.id))) return false;
      } else if (categoriaAtiva !== "todos") {
        const catPonto = removerAcentos((ponto.categoria_nome || "").trim());
        if (catPonto !== categoriaAtiva) return false;
      }

      if (bairroAtivo !== "todos") {
        const bPonto = removerAcentos((ponto.bairro || "").trim());
        if (bPonto !== bairroAtivo) return false;
      }

      if (subcategoriaAtiva !== "todos") {
        const subPonto = removerAcentos((ponto.subcategoria || "").trim());
        if (subPonto !== subcategoriaAtiva) return false;
      }

      if (!termo) return true;

      const campos = [
        ponto.nome,
        ponto.endereco,
        ponto.bairro || "",
        ponto.subcategoria || "",
        ponto.descricao || "",
        ponto.categoria_nome || "",
        ponto.tags || "",
      ]
        .map(removerAcentos)
        .join(" ");

      return campos.includes(termo);
    });

    return [...filtrados].sort((a, b) => {
      if (ordenacao === "nome") {
        return a.nome.localeCompare(b.nome, "pt-BR");
      }
      if (ordenacao === "avaliacoes") {
        return (
          (Number(b.total_avaliacoes) || 0) - (Number(a.total_avaliacoes) || 0)
        );
      }
      const diffNota =
        (Number(b.media_nota) || 0) - (Number(a.media_nota) || 0);
      if (diffNota !== 0) return diffNota;
      return a.nome.localeCompare(b.nome, "pt-BR");
    });
  }, [
    bairroAtivo,
    busca,
    categoriaAtiva,
    favoritosIds,
    ordenacao,
    pontos,
    subcategoriaAtiva,
  ]);

  const temFiltroAtivo =
    Boolean(busca.trim()) ||
    categoriaAtiva !== "todos" ||
    bairroAtivo !== "todos" ||
    subcategoriaAtiva !== "todos";

  function limparTodosFiltros() {
    setBusca("");
    setCategoriaAtiva("todos");
    setBairroAtivo("todos");
    setSubcategoriaAtiva("todos");
  }

  async function tentarRecarregar() {
    setCarregando(true);
    setErro(false);
    try {
      const lista = await listarPontos(0);
      setPontos(lista);
    } catch {
      setErro(true);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Cabeçalho com entrada orquestrada */}
      <header className="anim-hero-1 border-b border-line pb-8">
        <p className="text-sm font-semibold text-accent">
          Diretório local de Assis Chateaubriand
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              Guia de Serviços
            </h1>
            <p className="mt-2 text-base text-ink-secondary">
              Encontre gastronomia, saúde, comércio, turismo e serviços públicos
              avaliados pela comunidade.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            <p
              role="status"
              aria-atomic="true"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink-secondary"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-accent"
              />
              {pontosFiltrados.length}{" "}
              {pontosFiltrados.length === 1
                ? "local encontrado"
                : "locais encontrados"}
            </p>

            <button
              type="button"
              onClick={() => setModalSugestaoAberto(true)}
              className="btn-moderno inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14" />
                <path d="M5 12h14" />
              </svg>
              <span>Sugerir novo local</span>
            </button>
          </div>
        </div>

        {/* Controles de busca com anel de foco suave e botão limpar */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="group/search relative flex-1">
            <label htmlFor="buscaServicos" className="sr-only">
              Buscar por nome, endereço, bairro, subcategoria, categoria ou tag
            </label>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted transition-colors duration-200 group-focus-within/search:text-accent"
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
              id="buscaServicos"
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome, endereço, bairro, subcategoria ou tag..."
              className="w-full rounded-xl border border-line bg-surface py-2.5 pr-10 pl-10 text-base text-ink placeholder:text-ink-muted transition-all duration-200 focus:border-accent focus:shadow-[0_0_0_4px_rgba(37,99,235,0.14)] focus:outline-none sm:text-sm [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
            />
            {busca && (
              <button
                type="button"
                onClick={() => setBusca("")}
                aria-label="Limpar busca"
                className="absolute top-1/2 right-2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-accent transition-colors hover:bg-accent-soft hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {bairrosDisponiveis.length > 0 && (
              <div className="flex flex-1 items-center gap-2 sm:flex-none">
                <label
                  htmlFor="filtroBairroServicos"
                  className="shrink-0 text-xs font-semibold text-ink-muted"
                >
                  Bairro
                </label>
                <select
                  id="filtroBairroServicos"
                  value={bairroAtivo}
                  onChange={(e) => setBairroAtivo(e.target.value)}
                  className="flex-1 rounded-xl border border-line bg-surface px-3 py-2.5 text-base font-medium text-ink transition-all duration-200 focus:border-accent focus:shadow-[0_0_0_4px_rgba(37,99,235,0.14)] focus:outline-none sm:flex-none sm:text-sm"
                >
                  <option value="todos">Todos os bairros</option>
                  {bairrosDisponiveis.map(([chave, info]) => (
                    <option key={chave} value={chave}>
                      {info.rotulo} ({info.qtd})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-1 items-center gap-2 sm:flex-none">
              <label
                htmlFor="ordenarServicos"
                className="shrink-0 text-xs font-semibold text-ink-muted"
              >
                Ordenar por
              </label>
              <select
                id="ordenarServicos"
                value={ordenacao}
                onChange={(e) => setOrdenacao(e.target.value as Ordenacao)}
                className="flex-1 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base font-medium text-ink transition-all duration-200 focus:border-accent focus:shadow-[0_0_0_4px_rgba(37,99,235,0.14)] focus:outline-none sm:flex-none sm:text-sm"
              >
                <option value="nota">Melhor avaliados</option>
                <option value="avaliacoes">Mais avaliados</option>
                <option value="nome">Ordem alfabética</option>
              </select>
            </div>
          </div>
        </div>

        {/* Filtros por categoria com resposta tátil e contadores */}
        <div
          role="group"
          aria-label="Filtrar por categoria"
          className="no-scrollbar mt-4 flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
        >
          <button
            type="button"
            onClick={() => {
              setCategoriaAtiva("todos");
              setSubcategoriaAtiva("todos");
            }}
            aria-pressed={categoriaAtiva === "todos"}
            className={`btn-sutil inline-flex min-h-[38px] shrink-0 items-center gap-2 rounded-full border py-1.5 pr-3.5 pl-2 text-xs font-semibold whitespace-nowrap ${
              categoriaAtiva === "todos"
                ? "border-accent bg-accent text-accent-contrast shadow-sm"
                : "border-line bg-surface text-ink-secondary hover:border-accent hover:text-ink"
            }`}
          >
            <span
              aria-hidden="true"
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full [&>svg]:h-3 [&>svg]:w-3"
              style={
                categoriaAtiva === "todos"
                  ? { backgroundColor: "rgba(255,255,255,0.2)", color: "#ffffff" }
                  : { backgroundColor: "rgba(37, 99, 235, 0.12)", color: "#2563eb" }
              }
              dangerouslySetInnerHTML={{ __html: ICONES_SVG.todos }}
            />
            <span>Todos ({pontos.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setCategoriaAtiva("favoritos")}
            aria-pressed={categoriaAtiva === "favoritos"}
            className={`btn-sutil inline-flex min-h-[38px] shrink-0 items-center gap-2 rounded-full border py-1.5 pr-3.5 pl-2 text-xs font-semibold whitespace-nowrap ${
              categoriaAtiva === "favoritos"
                ? "border-[#db2777] bg-[#db2777] text-white shadow-sm"
                : "border-line bg-surface text-ink-secondary hover:border-[#db2777]/60 hover:text-ink"
            }`}
          >
            <span
              aria-hidden="true"
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full [&>svg]:h-3 [&>svg]:w-3"
              style={
                categoriaAtiva === "favoritos"
                  ? { backgroundColor: "rgba(255,255,255,0.2)", color: "#ffffff" }
                  : { backgroundColor: "rgba(219, 39, 119, 0.12)", color: "#db2777" }
              }
              dangerouslySetInnerHTML={{ __html: ICONES_SVG.favoritos }}
            />
            <span>Favoritos ({favoritosIds.size})</span>
          </button>

          {categorias.map(([chave, info]) => {
            const meta = obterMetaCategoria(info.rotulo);
            const ativa = categoriaAtiva === chave;
            return (
              <button
                key={chave}
                type="button"
                onClick={() => {
                  setCategoriaAtiva(chave);
                  setSubcategoriaAtiva("todos");
                }}
                aria-pressed={ativa}
                style={
                  ativa
                    ? {
                        backgroundColor: meta.cor,
                        borderColor: meta.cor,
                        color: "#ffffff",
                      }
                    : undefined
                }
                className={`btn-sutil inline-flex min-h-[38px] shrink-0 items-center gap-2 rounded-full border py-1.5 pr-3.5 pl-2 text-xs font-semibold whitespace-nowrap ${
                  ativa
                    ? "shadow-sm"
                    : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full [&>svg]:h-3 [&>svg]:w-3"
                  style={
                    ativa
                      ? { backgroundColor: "rgba(255,255,255,0.2)", color: "#ffffff" }
                      : { backgroundColor: meta.bg, color: meta.cor }
                  }
                  dangerouslySetInnerHTML={{ __html: meta.svg }}
                />
                <span>
                  {info.rotulo} ({info.qtd})
                </span>
              </button>
            );
          })}
        </div>

        {/* Filtros secundários de subcategoria quando disponíveis */}
        {subcategoriasDisponiveis.length > 0 && (
          <div
            role="group"
            aria-label="Filtrar por subcategoria"
            className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3"
          >
            <span className="text-xs font-semibold text-ink-muted">
              Subcategoria:
            </span>
            <button
              type="button"
              onClick={() => setSubcategoriaAtiva("todos")}
              aria-pressed={subcategoriaAtiva === "todos"}
              className={`inline-flex min-h-[34px] items-center whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                subcategoriaAtiva === "todos"
                  ? "border-accent bg-accent text-accent-contrast"
                  : "border-line bg-surface text-ink-secondary hover:border-accent hover:text-ink"
              }`}
            >
              Todas
            </button>
            {subcategoriasDisponiveis.map(([chave, info]) => {
              const ativa = subcategoriaAtiva === chave;
              return (
                <button
                  key={chave}
                  type="button"
                  onClick={() => setSubcategoriaAtiva(chave)}
                  aria-pressed={ativa}
                  className={`inline-flex min-h-[34px] items-center whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    ativa
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-line bg-surface text-ink-secondary hover:border-accent hover:text-ink"
                  }`}
                >
                  {info.rotulo} ({info.qtd})
                </button>
              );
            })}
            {temFiltroAtivo && (
              <button
                type="button"
                onClick={limparTodosFiltros}
                className="ml-auto text-xs font-semibold text-accent hover:underline"
              >
                Limpar filtros
              </button>
            )}
          </div>
        )}
      </header>

      {/* Grade de resultados */}
      <section aria-label="Lista de locais" className="mt-8">
        {erro ? (
          <div className="anim-card-in rounded-2xl border border-line bg-surface p-10 text-center">
            <h2 className="text-lg font-bold text-ink">
              Não foi possível carregar os serviços agora
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              O servidor pode estar iniciando. Tente atualizar em alguns
              segundos.
            </p>
            <button
              type="button"
              disabled={carregando}
              onClick={() => void tentarRecarregar()}
              className="btn-moderno mt-4 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover disabled:opacity-60"
            >
              {carregando ? "Carregando..." : "Tentar novamente"}
            </button>
          </div>
        ) : pontosFiltrados.length === 0 ? (
          <div className="anim-card-in rounded-2xl border border-line bg-surface p-10 text-center">
            <h2 className="text-lg font-bold text-ink">
              Nenhum local encontrado
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              {categoriaAtiva === "favoritos"
                ? "Você ainda não favoritou locais ou nenhum favorito corresponde à busca."
                : "Tente buscar outro termo ou limpar os filtros selecionados."}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={limparTodosFiltros}
                className="btn-sutil rounded-xl border border-line bg-page px-4 py-2 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
              >
                Limpar filtros
              </button>
              <button
                type="button"
                onClick={() => setModalSugestaoAberto(true)}
                className="btn-moderno rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
              >
                Sugerir este local
              </button>
            </div>
          </div>
        ) : (
          <div
            key={`${categoriaAtiva}-${bairroAtivo}-${subcategoriaAtiva}-${ordenacao}`}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {pontosFiltrados.map((ponto, indice) => (
              <CardPonto
                key={ponto.id}
                ponto={ponto}
                indice={indice}
                favoritado={favoritosIds.has(Number(ponto.id))}
                aoAlternarFavorito={(id) => void alternarFavorito(id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Modal comunitário para sugerir novo local */}
      <ModalSugestaoPonto
        aberto={modalSugestaoAberto}
        tipo="novo_local"
        categoriasDisponiveis={nomesCategorias}
        aoFechar={() => setModalSugestaoAberto(false)}
      />
    </div>
  );
}
