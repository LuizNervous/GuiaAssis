"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BadgeCategoria } from "@/components/BadgeCategoria";
import { ModalSugestaoPonto } from "@/components/ModalSugestaoPonto";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import {
  ApiError,
  apiRequest,
  buscarPontoPorId,
  listarAvaliacoesDoPonto,
} from "@/lib/api";
import { urlFotoUsuario, urlImagemPonto } from "@/lib/imagens";
import { formatarDistancia } from "@/lib/mapaUtils";
import {
  extrairFaixasHorario,
  normalizarSiteOuInstagram,
  normalizarTelefoneHref,
  normalizarWhatsappHref,
  textoOpcionalLimpo,
  type PontoRelacionado,
} from "@/lib/pontoUtils";
import {
  TAGS_AVALIACAO,
  type AvaliacaoPonto,
  type Ponto,
  type TagAvaliacao,
} from "@/types";

interface AvaliacaoPontoClientProps {
  pontoInicial: Ponto;
  avaliacoesIniciais: AvaliacaoPonto[];
  locaisRelacionados?: PontoRelacionado[];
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

function CardLocalRelacionado({ item }: { item: PontoRelacionado }) {
  const { ponto, distanciaMetros } = item;
  const [src, setSrc] = useState(() => urlImagemPonto(ponto.imagem));
  const nota = Number(ponto.media_nota) || 0;
  const bairro = textoOpcionalLimpo(ponto.bairro);
  const subcategoria = textoOpcionalLimpo(ponto.subcategoria);

  return (
    <Link
      href={`/servicos/${ponto.id}`}
      className="card-moderno group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface hover:border-accent/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-subtle">
        <Image
          src={src}
          alt={ponto.nome}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          onError={() => setSrc("/imagens/placeholder.png")}
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {distanciaMetros !== null && (
          <span className="absolute right-2.5 bottom-2.5 rounded-full bg-surface/95 px-2.5 py-0.5 text-[11px] font-bold text-ink shadow-sm backdrop-blur-sm">
            {formatarDistancia(distanciaMetros)}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <BadgeCategoria
            categoria={ponto.categoria_nome}
            rotulo={ponto.categoria_nome || "Geral"}
          />
          {subcategoria && (
            <span className="max-w-full truncate whitespace-nowrap rounded-full border border-line bg-page px-2 py-0.5 text-[11px] font-semibold text-ink-secondary">
              {subcategoria}
            </span>
          )}
        </div>

        <h3 className="mt-2.5 line-clamp-2 text-sm font-bold leading-snug text-ink transition-colors group-hover:text-accent">
          {ponto.nome}
        </h3>

        <p className="mt-1 line-clamp-1 text-xs text-ink-muted">
          {bairro ? `${bairro} · ${ponto.endereco}` : ponto.endereco}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-xs">
          <span className="font-semibold text-ink">
            <span aria-hidden="true" className="text-amber-500">
              ★
            </span>{" "}
            {nota.toFixed(1)}
          </span>
          <span className="font-semibold text-accent group-hover:underline">
            Ver local →
          </span>
        </div>
      </div>
    </Link>
  );
}

export function AvaliacaoPontoClient({
  pontoInicial,
  avaliacoesIniciais,
  locaisRelacionados = [],
}: AvaliacaoPontoClientProps) {
  const { usuario, favoritosIds, alternarFavorito } = useAuth();
  const { mostrarAlerta } = useToast();

  const [ponto, setPonto] = useState<Ponto>(pontoInicial);
  const [avaliacoes, setAvaliacoes] =
    useState<AvaliacaoPonto[]>(avaliacoesIniciais);
  const [srcImagem, setSrcImagem] = useState(() =>
    urlImagemPonto(pontoInicial.imagem),
  );
  const [idAnterior, setIdAnterior] = useState(pontoInicial.id);

  const [nota, setNota] = useState<number>(0);
  const [notaHover, setNotaHover] = useState<number>(0);
  const [tagsSelecionadas, setTagsSelecionadas] = useState<TagAvaliacao[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [modalCorrecaoAberto, setModalCorrecaoAberto] = useState(false);

  if (pontoInicial.id !== idAnterior) {
    setIdAnterior(pontoInicial.id);
    setPonto(pontoInicial);
    setAvaliacoes(avaliacoesIniciais);
    setSrcImagem(urlImagemPonto(pontoInicial.imagem));
    setModalCorrecaoAberto(false);
  }

  const favoritado = favoritosIds.has(Number(ponto.id));
  const mediaNota = Number(ponto.media_nota) || 0;
  const totalAvaliacoes = Number(ponto.total_avaliacoes) || 0;
  const lat = Number(ponto.latitude);
  const lng = Number(ponto.longitude);
  const temCoordenadas = Number.isFinite(lat) && Number.isFinite(lng);

  const telefoneLimpo = textoOpcionalLimpo(ponto.telefone);
  const telefoneHref = normalizarTelefoneHref(ponto.telefone);
  const whatsappLimpo = textoOpcionalLimpo(ponto.whatsapp);
  const whatsappHref = normalizarWhatsappHref(ponto.whatsapp, ponto.nome);
  const siteInfo = normalizarSiteOuInstagram(ponto.site_ou_instagram);
  const faixasHorario = extrairFaixasHorario(ponto.horario_funcionamento);
  const bairroLimpo = textoOpcionalLimpo(ponto.bairro);
  const subcategoriaLimpa = textoOpcionalLimpo(ponto.subcategoria);

  const temContatosRapidos = Boolean(telefoneHref || whatsappHref || siteInfo);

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

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        await navigator.share({
          title: `${ponto.nome} | Guia Assis`,
          text: texto,
          url,
        });
        return;
      } catch (erro) {
        if (erro instanceof DOMException && erro.name === "AbortError") {
          return;
        }
      }
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        mostrarAlerta(
          "Link copiado para a área de transferência!",
          "sucesso",
          2800,
        );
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
          <div className="relative aspect-[16/10] w-full bg-subtle lg:col-span-5 lg:aspect-auto lg:min-h-[340px]">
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
            <div className="space-y-3.5">
              {/* Badges de classificação, bairro e nota */}
              <div className="flex flex-wrap items-center gap-2">
                <BadgeCategoria
                  categoria={ponto.categoria_nome}
                  rotulo={ponto.categoria_nome || "Geral"}
                />
                {subcategoriaLimpa && (
                  <Link
                    href={`/servicos?subcategoria=${encodeURIComponent(subcategoriaLimpa)}`}
                    className="inline-flex min-w-0 items-center whitespace-nowrap rounded-full border border-line bg-page px-2.5 py-1 text-xs font-semibold text-ink-secondary transition-colors hover:border-accent hover:text-accent"
                  >
                    {subcategoriaLimpa}
                  </Link>
                )}
                {bairroLimpo && (
                  <Link
                    href={`/servicos?bairro=${encodeURIComponent(bairroLimpo)}`}
                    className="inline-flex min-w-0 items-center gap-1 whitespace-nowrap rounded-full border border-line bg-page px-2.5 py-1 text-xs font-semibold text-ink-secondary transition-colors hover:border-accent hover:text-accent"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5 shrink-0 text-accent"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>{bairroLimpo}</span>
                  </Link>
                )}
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-subtle px-2.5 py-1 text-xs font-semibold text-ink">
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

              <p className="flex items-start gap-2 text-sm font-medium text-ink-muted">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>
                  {ponto.endereco}
                  {bairroLimpo &&
                  !ponto.endereco
                    .toLowerCase()
                    .includes(bairroLimpo.toLowerCase())
                    ? ` — ${bairroLimpo}`
                    : ""}
                </span>
              </p>

              {ponto.descricao && (
                <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                  {ponto.descricao}
                </p>
              )}

              {/* Bloco de horário de funcionamento quando preenchido */}
              {faixasHorario.length > 0 && (
                <div className="rounded-xl border border-line bg-page p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-ink">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="h-4 w-4 shrink-0 text-accent"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    <span>Horário de funcionamento</span>
                  </div>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {faixasHorario.map((faixa) => (
                      <li
                        key={faixa}
                        className="rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink-secondary"
                      >
                        {faixa}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Botões de contato direto (Ligar, WhatsApp, Site / Instagram) */}
              {temContatosRapidos && (
                <div
                  role="group"
                  aria-label="Contatos diretos do local"
                  className="flex flex-wrap items-center gap-2.5 pt-1"
                >
                  {telefoneHref && (
                    <a
                      href={telefoneHref}
                      className="btn-sutil inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-accent/45 bg-accent-soft px-4 py-2 text-xs font-semibold text-accent hover:border-accent"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-4 w-4 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                      <span>Ligar</span>
                      {telefoneLimpo && (
                        <span className="font-mono text-[11px] opacity-90">
                          {telefoneLimpo}
                        </span>
                      )}
                    </a>
                  )}

                  {whatsappHref && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-sutil inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-success/50 bg-success-soft px-4 py-2 text-xs font-semibold text-success hover:border-success"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-4 w-4 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                      </svg>
                      <span>WhatsApp</span>
                      {whatsappLimpo && (
                        <span className="hidden font-mono text-[11px] opacity-90 sm:inline">
                          {whatsappLimpo}
                        </span>
                      )}
                    </a>
                  )}

                  {siteInfo && (
                    <a
                      href={siteInfo.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-sutil inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-line bg-page px-4 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                    >
                      {siteInfo.ehInstagram ? (
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className="h-4 w-4 shrink-0"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect
                            width="20"
                            height="20"
                            x="2"
                            y="2"
                            rx="5"
                            ry="5"
                          />
                          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                        </svg>
                      ) : (
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className="h-4 w-4 shrink-0"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <path d="M2 12h20" />
                          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                        </svg>
                      )}
                      <span>{siteInfo.rotulo}</span>
                      <span className="max-w-[160px] truncate text-[11px] font-normal text-ink-muted">
                        {siteInfo.exibicao}
                      </span>
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Ações de navegação, favoritos e colaboração */}
            <div className="space-y-3 border-t border-line pt-5">
              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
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
                    className="h-4 w-4 shrink-0"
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
                    className="h-4 w-4 shrink-0"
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

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-line bg-page/70 px-3.5 py-2.5 text-xs">
                <span className="text-ink-muted">
                  Viu algum telefone, horário ou dado desatualizado?
                </span>
                <button
                  type="button"
                  onClick={() => setModalCorrecaoAberto(true)}
                  className="inline-flex items-center gap-1.5 font-semibold text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                  Sugerir correção
                </button>
              </div>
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

      {/* Locais próximos / mesma categoria */}
      {locaisRelacionados.length > 0 && (
        <section
          aria-labelledby="titulo-locais-proximos"
          className="mt-12 border-t border-line pt-10"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-accent">
                Continue explorando
              </p>
              <h2
                id="titulo-locais-proximos"
                className="mt-1 font-display text-2xl font-bold text-ink"
              >
                Locais próximos e na categoria {ponto.categoria_nome}
              </h2>
            </div>
            <Link
              href={`/servicos?categoria=${encodeURIComponent(ponto.categoria_nome)}`}
              className="btn-sutil inline-flex min-h-[40px] items-center justify-center rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
            >
              Ver todos em {ponto.categoria_nome} →
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {locaisRelacionados.map((item) => (
              <CardLocalRelacionado key={item.ponto.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* Modal de sugestão de correção pré-preenchido */}
      <ModalSugestaoPonto
        aberto={modalCorrecaoAberto}
        tipo="correcao"
        ponto={ponto}
        aoFechar={() => setModalCorrecaoAberto(false)}
      />
    </div>
  );
}
