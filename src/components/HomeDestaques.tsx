import Link from "next/link";
import { BadgeCategoria, IconeCategoria } from "@/components/BadgeCategoria";
import { ImagemPontoCard } from "@/components/ImagemPontoCard";
import { listarPontos } from "@/lib/api";
import type { Ponto } from "@/types";

const CATEGORIAS_FALLBACK = [
  { rotulo: "Restaurantes e Gastronomia", busca: "Restaurante" },
  { rotulo: "Farmácias e Saúde", busca: "Farmácia" },
  { rotulo: "Praças e Lazer", busca: "Praça" },
  { rotulo: "Hospitais e UBSs", busca: "UBS" },
  { rotulo: "Postos de Combustível", busca: "Posto" },
  { rotulo: "Cultura e Eventos", busca: "Teatro" },
];

function removerAcentos(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function HomeDestaquesSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <div className="skeleton-shimmer h-7 w-64 rounded-lg" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="skeleton-shimmer h-20 rounded-xl border border-line"
            />
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="skeleton-shimmer h-7 w-72 rounded-lg" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="skeleton-shimmer h-72 rounded-2xl border border-line"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export async function HomeDestaquesCarregados() {
  let pontos: Ponto[] = [];

  try {
    pontos = await listarPontos(300);
  } catch {
    pontos = [];
  }

  const mapaCategorias = new Map<
    string,
    { chave: string; rotulo: string; qtd: number }
  >();

  for (const ponto of pontos) {
    if (!ponto.categoria_nome) continue;
    const rotulo = ponto.categoria_nome.trim();
    const chave = removerAcentos(rotulo);
    const existente = mapaCategorias.get(chave);
    if (existente) {
      existente.qtd += 1;
    } else {
      mapaCategorias.set(chave, { chave, rotulo, qtd: 1 });
    }
  }

  const categoriasPrincipais = Array.from(mapaCategorias.values())
    .sort((a, b) => b.qtd - a.qtd)
    .slice(0, 6);

  const destaques = [...pontos]
    .sort((a, b) => {
      const notaA = Number(a.media_nota) || 0;
      const notaB = Number(b.media_nota) || 0;
      if (notaB !== notaA) return notaB - notaA;
      const avA = Number(a.total_avaliacoes) || 0;
      const avB = Number(b.total_avaliacoes) || 0;
      if (avB !== avA) return avB - avA;
      return a.nome.localeCompare(b.nome, "pt-BR");
    })
    .slice(0, 6);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
      {/* Explore por categoria */}
      <section aria-labelledby="titulo-categorias-home">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2
              id="titulo-categorias-home"
              className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
            >
              Explore por categoria
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              {pontos.length > 0
                ? `${pontos.length} locais cadastrados em Assis Chateaubriand, prontos para filtrar ou traçar rota.`
                : "Acesse diretamente os segmentos mais buscados por moradores e visitantes."}
            </p>
          </div>
          <Link
            href="/servicos"
            className="text-sm font-semibold text-accent hover:underline"
          >
            Ver todas as categorias
          </Link>
        </div>

        {categoriasPrincipais.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categoriasPrincipais.map((cat) => (
              <Link
                key={cat.chave}
                href={`/servicos?categoria=${encodeURIComponent(cat.chave)}`}
                className="group flex flex-col justify-between rounded-xl border border-line bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-sm"
              >
                <div className="space-y-3">
                  <IconeCategoria
                    categoria={cat.rotulo}
                    tamanho="md"
                    className="transition-transform duration-200 group-hover:scale-105"
                  />
                  <span className="block text-sm font-bold leading-snug text-ink transition-colors group-hover:text-accent">
                    {cat.rotulo}
                  </span>
                </div>
                <span className="mt-3 text-xs font-medium text-ink-muted">
                  {cat.qtd} {cat.qtd === 1 ? "local" : "locais"}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {CATEGORIAS_FALLBACK.map((cat) => (
              <Link
                key={cat.rotulo}
                href={`/servicos?q=${encodeURIComponent(cat.busca)}`}
                className="group flex flex-col justify-between rounded-xl border border-line bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-sm"
              >
                <div className="space-y-3">
                  <IconeCategoria
                    categoria={cat.rotulo}
                    tamanho="md"
                    className="transition-transform duration-200 group-hover:scale-105"
                  />
                  <span className="block text-sm font-bold leading-snug text-ink transition-colors group-hover:text-accent">
                    {cat.rotulo}
                  </span>
                </div>
                <span className="mt-3 text-xs font-medium text-accent">
                  Explorar
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Locais em destaque */}
      {destaques.length > 0 && (
        <section aria-labelledby="titulo-destaques-home">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2
                id="titulo-destaques-home"
                className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
              >
                Locais em destaque na cidade
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Lugares mais bem avaliados pela comunidade chateaubriandense no
                Guia Assis.
              </p>
            </div>
            <Link
              href="/mapa"
              className="text-sm font-semibold text-accent hover:underline"
            >
              Ver todos no mapa interativo
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destaques.map((ponto) => {
              const mediaNota = Number(ponto.media_nota) || 0;
              const totalAvaliacoes = Number(ponto.total_avaliacoes) || 0;
              return (
                <article
                  key={ponto.id}
                  className="card-moderno group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface hover:border-accent/65"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-subtle">
                    <ImagemPontoCard imagem={ponto.imagem} alt={ponto.nome} />
                    <BadgeCategoria
                      categoria={ponto.categoria_nome}
                      rotulo={ponto.categoria_nome || "Serviço"}
                      variante="overlay"
                      className="absolute top-3 left-3"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-bold leading-snug text-ink">
                        <Link
                          href={`/servicos/${ponto.id}`}
                          className="transition-colors group-hover:text-accent hover:underline"
                        >
                          {ponto.nome}
                        </Link>
                      </h3>
                      {totalAvaliacoes > 0 && (
                        <span
                          aria-label={`Nota ${mediaNota.toFixed(1)} de 5`}
                          className="flex shrink-0 items-center gap-1 rounded-lg bg-subtle px-2 py-0.5 text-xs font-semibold text-ink"
                        >
                          <span aria-hidden="true" className="text-amber-500">
                            ★
                          </span>
                          {mediaNota.toFixed(1)}
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-xs text-ink-muted">
                      {ponto.endereco}
                    </p>

                    {ponto.descricao && (
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                        {ponto.descricao}
                      </p>
                    )}

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-4">
                      <Link
                        href={`/servicos/${ponto.id}`}
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        Ver detalhes e avaliações
                      </Link>
                      <Link
                        href={`/mapa?ponto=${ponto.id}`}
                        className="rounded-lg border border-line bg-page px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
                      >
                        No mapa
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
