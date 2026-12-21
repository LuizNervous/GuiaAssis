"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import {
  ApiError,
  apiRequest,
  buscarPontoPorId,
  listarAvaliacoesDoPonto,
} from "@/lib/api";
import { urlFotoUsuario, urlImagemPonto } from "@/lib/imagens";
import {
  TAGS_AVALIACAO,
  type AvaliacaoPonto,
  type Ponto,
  type TagAvaliacao,
} from "@/types";

interface AvaliacaoPontoClientProps {
  pontoInicial: Ponto;
  avaliacoesIniciais: AvaliacaoPonto[];
}

function AvatarAvaliacao({
  foto,
  nome,
}: {
  foto: string | null;
  nome: string;
}) {
  const [src, setSrc] = useState(() => urlFotoUsuario(foto));
  return (
    <Image
      src={src}
      alt={nome}
      width={36}
      height={36}
      onError={() => setSrc("/imagens/IUsuario.png")}
      className="h-9 w-9 shrink-0 rounded-full object-cover"
    />
  );
}

export function AvaliacaoPontoClient({
  pontoInicial,
  avaliacoesIniciais,
}: AvaliacaoPontoClientProps) {
  const { usuario, favoritosIds, alternarFavorito } = useAuth();
  const { mostrarAlerta } = useToast();

  const [ponto, setPonto] = useState<Ponto>(pontoInicial);
  const [avaliacoes, setAvaliacoes] =
    useState<AvaliacaoPonto[]>(avaliacoesIniciais);
  const [srcImagem, setSrcImagem] = useState(() =>
    urlImagemPonto(pontoInicial.imagem),
  );

  const [nota, setNota] = useState<number>(0);
  const [notaHover, setNotaHover] = useState<number>(0);
  const [tagsSelecionadas, setTagsSelecionadas] = useState<TagAvaliacao[]>([]);
  const [enviando, setEnviando] = useState(false);

  const favoritado = favoritosIds.has(Number(ponto.id));
  const mediaNota = Number(ponto.media_nota) || 0;
  const totalAvaliacoes = Number(ponto.total_avaliacoes) || 0;
  const lat = Number(ponto.latitude);
  const lng = Number(ponto.longitude);
  const temCoordenadas = Number.isFinite(lat) && Number.isFinite(lng);

  function alternarTag(tag: TagAvaliacao) {
    setTagsSelecionadas((atual) =>
      atual.includes(tag) ? atual.filter((t) => t !== tag) : [...atual, tag],
    );
  }

  async function enviarAvaliacao(evento: React.FormEvent) {
    evento.preventDefault();

    if (!usuario) {
      mostrarAlerta("Entre na sua conta para avaliar este local.", "info");
      return;
    }
    if (nota < 1 || nota > 5) {
      mostrarAlerta("Selecione uma nota de 1 a 5 estrelas.", "erro");
      return;
    }

    setEnviando(true);
    try {
      await apiRequest("/avaliar", {
        method: "POST",
        body: {
          id_ponto: ponto.id,
          nota,
          tags: tagsSelecionadas,
        },
      });

      mostrarAlerta("Avaliação salva com sucesso!", "sucesso", 3200);

      const [pontoAtualizado, listaAtualizada] = await Promise.all([
        buscarPontoPorId(ponto.id, 0),
        listarAvaliacoesDoPonto(ponto.id),
      ]);
      setPonto(pontoAtualizado);
      setAvaliacoes(listaAtualizada);
    } catch (erro) {
      const mensagem =
        erro instanceof ApiError
          ? erro.message
          : "Não foi possível salvar sua avaliação agora.";
      mostrarAlerta(mensagem, "erro", 4000);
    } finally {
      setEnviando(false);
    }
  }

  async function compartilharLocal() {
    const url = window.location.href;
    const texto = ponto.descricao
      ? `${ponto.nome} — ${ponto.descricao}`
      : `${ponto.nome} (${ponto.endereco}) no Guia Assis`;

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${ponto.nome} | Guia Assis`,
          text: texto,
          url,
        });
        return;
      } catch (erro) {
        // Usuário cancelou o diálogo nativo de compartilhamento
        if (erro instanceof DOMException && erro.name === "AbortError") {
          return;
        }
      }
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        mostrarAlerta("Link copiado para a área de transferência!", "sucesso", 2800);
        return;
      }
    } catch {
      // Fallback abaixo caso a permissão de área de transferência seja negada
    }

    mostrarAlerta(
      "Não foi possível copiar automaticamente. Copie o endereço na barra do navegador.",
      "info",
      4000,
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Navegação estrutural (Breadcrumbs) */}
      <nav aria-label="Navegação estrutural" className="mb-6 text-sm">
        <ol className="flex flex-wrap items-center gap-2 text-ink-muted">
          <li>
            <Link href="/" className="hover:text-accent hover:underline">
              Início
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/servicos" className="hover:text-accent hover:underline">
              Guia de Serviços
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-ink">
            {ponto.nome}
          </li>
        </ol>
      </nav>

      {/* Cartão principal do local */}
      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative aspect-[16/10] w-full bg-subtle lg:col-span-5 lg:aspect-auto lg:min-h-[320px]">
            <Image
              src={srcImagem}
              alt={ponto.nome}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              onError={() => setSrcImagem("/imagens/placeholder.png")}
              className="object-cover"
            />
          </div>

          <div className="flex flex-col justify-between space-y-5 p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-lg bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                  {ponto.categoria_nome || "Geral"}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-subtle px-2.5 py-1 text-xs font-semibold text-ink">
                  <span aria-hidden="true" className="text-amber-500">
                    ★
                  </span>
                  {mediaNota.toFixed(1)} ({totalAvaliacoes}{" "}
                  {totalAvaliacoes === 1 ? "avaliação" : "avaliações"})
                </span>
              </div>

              <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-4xl">
                {ponto.nome}
              </h1>

              <p className="text-sm font-medium text-ink-muted">
                {ponto.endereco}
              </p>

              {ponto.descricao && (
                <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                  {ponto.descricao}
                </p>
              )}
            </div>

            {/* Ações */}
            <div className="grid grid-cols-2 gap-2.5 border-t border-line pt-5 sm:flex sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => void alternarFavorito(ponto.id)}
                aria-pressed={favoritado}
                className={`btn-sutil inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
                  favoritado
                    ? "border-rose-500 bg-rose-600 text-white"
                    : "border-line bg-page text-ink hover:border-accent hover:text-accent"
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
                {favoritado ? "Favoritado" : "Favoritar"}
              </button>

              <Link
                href={`/mapa?ponto=${ponto.id}`}
                className="btn-moderno inline-flex min-h-[42px] items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
              >
                Ver no mapa
              </Link>

              {temCoordenadas && (
                <>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sutil inline-flex min-h-[42px] items-center justify-center rounded-xl border border-line bg-page px-4 py-2.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                  >
                    Google Maps
                  </a>
                  <a
                    href={`https://waze.com/ul?ll=${lat},${lng}&navigate=yes`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sutil inline-flex min-h-[42px] items-center justify-center rounded-xl border border-line bg-page px-4 py-2.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                  >
                    Abrir no Waze
                  </a>
                </>
              )}

              <button
                type="button"
                onClick={() => void compartilharLocal()}
                className="btn-sutil inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-line bg-page px-4 py-2.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
                </svg>
                Compartilhar
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Formulário de avaliação + Lista da comunidade */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sua avaliação */}
        <section
          aria-labelledby="titulo-sua-avaliacao"
          className="lg:col-span-5"
        >
          <div className="rounded-2xl border border-line bg-surface p-6">
            <h2
              id="titulo-sua-avaliacao"
              className="text-xl font-bold text-ink"
            >
              Sua avaliação
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Compartilhe sua experiência para ajudar outros moradores e
              visitantes.
            </p>

            {!usuario ? (
              <div className="mt-5 space-y-3 rounded-xl border border-line bg-page p-5">
                <p className="text-sm text-ink-secondary">
                  Entre na sua conta para dar uma nota e escolher tags sobre
                  este local.
                </p>
                <Link
                  href="/login"
                  className="inline-flex rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover"
                >
                  Entrar para avaliar
                </Link>
              </div>
            ) : (
              <form onSubmit={enviarAvaliacao} className="mt-5 space-y-5">
                <div>
                  <span className="block text-sm font-semibold text-ink">
                    Nota de 1 a 5 estrelas
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Selecione uma nota de 1 a 5 estrelas"
                    className="mt-2 flex items-center gap-1.5"
                    onMouseLeave={() => setNotaHover(0)}
                  >
                    {[1, 2, 3, 4, 5].map((estrela) => {
                      const preenchida = estrela <= (notaHover || nota);
                      return (
                        <button
                          key={estrela}
                          type="button"
                          role="radio"
                          aria-checked={nota === estrela}
                          aria-label={`${estrela} ${estrela === 1 ? "estrela" : "estrelas"}`}
                          onMouseEnter={() => setNotaHover(estrela)}
                          onClick={() => setNota(estrela)}
                          className={`rounded-lg p-1 text-3xl leading-none transition-transform hover:scale-110 ${
                            preenchida ? "text-amber-500" : "text-line-strong"
                          }`}
                        >
                          ★
                        </button>
                      );
                    })}
                    {nota > 0 && (
                      <span className="ml-2 text-xs font-semibold text-ink-muted">
                        {nota}/5
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-ink">
                    O que você achou?{" "}
                    <span className="font-normal text-ink-muted">
                      (Opcional)
                    </span>
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {TAGS_AVALIACAO.map((tag) => {
                      const ativa = tagsSelecionadas.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          aria-pressed={ativa}
                          onClick={() => alternarTag(tag)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            ativa
                              ? "border-accent bg-accent text-accent-contrast"
                              : "border-line bg-page text-ink-secondary hover:border-accent hover:text-ink"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={enviando}
                  className="w-full rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover disabled:opacity-60"
                >
                  {enviando ? "Salvando avaliação..." : "Salvar avaliação"}
                </button>
              </form>
            )}
          </div>
        </section>

        {/* Avaliações da comunidade */}
        <section
          aria-labelledby="titulo-avaliacoes-comunidade"
          className="space-y-4 lg:col-span-7"
        >
          <div className="flex items-baseline justify-between">
            <h2
              id="titulo-avaliacoes-comunidade"
              className="text-xl font-bold text-ink"
            >
              Avaliações da comunidade
            </h2>
            <span className="text-xs font-medium text-ink-muted">
              {avaliacoes.length}{" "}
              {avaliacoes.length === 1 ? "registro" : "registros"}
            </span>
          </div>

          {avaliacoes.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center">
              <p className="text-sm font-semibold text-ink">
                Nenhuma avaliação publicada ainda
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Seja a primeira pessoa a avaliar {ponto.nome}.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {avaliacoes.map((item) => {
                const notaItem = Number(item.nota) || 0;
                const tagsItem = item.tags
                  ? item.tags
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean)
                  : [];

                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-line bg-surface p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <AvatarAvaliacao
                          foto={item.usuario_foto}
                          nome={item.usuario_nome || "Usuário"}
                        />
                        <strong className="text-sm font-semibold text-ink">
                          {item.usuario_nome || "Usuário"}
                        </strong>
                      </div>
                      <span
                        aria-label={`Nota ${notaItem} de 5`}
                        className="text-sm tracking-wider text-amber-500"
                      >
                        {"★".repeat(notaItem)}
                        <span className="text-line-strong">
                          {"☆".repeat(Math.max(0, 5 - notaItem))}
                        </span>
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tagsItem.length > 0 ? (
                        tagsItem.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent"
                          >
                            {tag}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-ink-muted">
                          Sem tags adicionais
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
