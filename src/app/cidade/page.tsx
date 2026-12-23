import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  DADOS_OFICIAIS_CIDADE,
  DESTAQUES_CONHECA_ASSIS,
  DISTANCIAS_RODOVIARIAS,
  DISTRITOS_E_LOCALIDADES,
  EVENTOS_TRADICIONAIS,
  PERGUNTAS_FREQUENTES_CIDADE,
  RODOVIAS_DE_ACESSO,
} from "@/data/assisChateaubriand";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://guiaassis.vercel.app"
).replace(/\/$/, "");

export const metadata: Metadata = {
  title: "Conheça Assis Chateaubriand",
  description:
    "Guia completo sobre Assis Chateaubriand (PR): dados oficiais do IBGE, o que fazer, parques, como chegar pelas rodovias PR-239, PR-486 e PR-317, distritos, eventos como a Expo Assis e perguntas frequentes.",
  alternates: {
    canonical: "/cidade",
  },
  openGraph: {
    title: "Conheça Assis Chateaubriand | Guia Assis",
    description:
      "Dados oficiais, pontos de lazer, como chegar, distritos, eventos tradicionais e dúvidas frequentes sobre Assis Chateaubriand, Paraná.",
    type: "article",
    images: ["/imagens/assis3.png"],
  },
};

const JSON_LD_CIDADE = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "City",
      name: "Assis Chateaubriand",
      alternateName: "Cidade Morada Amiga",
      description:
        "Município brasileiro localizado no Oeste do Paraná, no Vale do Piquiri, integrante da região turística Riquezas do Oeste.",
      url: `${SITE_URL}/cidade`,
      containedInPlace: {
        "@type": "AdministrativeArea",
        name: "Paraná",
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: PERGUNTAS_FREQUENTES_CIDADE.map((item) => ({
        "@type": "Question",
        name: item.pergunta,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.resposta,
        },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Início",
          item: `${SITE_URL}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Conheça Assis",
          item: `${SITE_URL}/cidade`,
        },
      ],
    },
  ],
};

export default function ConhecaAssisPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(JSON_LD_CIDADE).replace(/</g, "\\u003c"),
        }}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Abertura editorial assimétrica */}
        <header className="anim-hero-1 grid grid-cols-1 items-center gap-10 border-b border-line pb-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <p className="text-sm font-semibold text-accent">
              Guia do visitante e do morador · Oeste do Paraná
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              Conheça Assis Chateaubriand, a Cidade Morada Amiga
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              Situada no Vale do Piquiri e integrada à região turística Riquezas
              do Oeste, Assis Chateaubriand combina a força do agronegócio e da
              agroindústria com uma rotina acolhedora, praças arborizadas,
              ensino federal e eventos tradicionais que movimentam toda a
              microrregião.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/mapa"
                className="btn-moderno inline-flex min-h-[44px] items-center justify-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
              >
                Explorar no mapa
              </Link>
              <Link
                href="/servicos"
                className="btn-sutil inline-flex min-h-[44px] items-center justify-center rounded-xl border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
              >
                Ver guia de serviços
              </Link>
              <Link
                href="/utilidade-publica"
                className="btn-sutil inline-flex min-h-[44px] items-center justify-center rounded-xl border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
              >
                Telefones úteis
              </Link>
            </div>
          </div>

          <figure className="overflow-hidden rounded-2xl border border-line bg-surface lg:col-span-5">
            <div className="relative aspect-[4/3] w-full bg-subtle">
              <Image
                src="/imagens/assis3.png"
                alt="Vista de Assis Chateaubriand no Vale do Piquiri, Oeste do Paraná"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
            <figcaption className="border-t border-line px-4 py-3 text-xs text-ink-muted">
              Assis Chateaubriand (PR) — polo regional de serviços, educação e
              agroindústria no Oeste paranaense.
            </figcaption>
          </figure>
        </header>

        {/* Raio-X oficial (IBGE) */}
        <section
          aria-labelledby="titulo-dados-ibge"
          className="border-b border-line py-12"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2
                id="titulo-dados-ibge"
                className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
              >
                Assis em números oficiais
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Indicadores demográficos, geográficos e institucionais com base
                no IBGE e registros municipais.
              </p>
            </div>
            <Link
              href="/historia"
              className="text-sm font-semibold text-accent hover:underline"
            >
              Ler história completa desde 1958
            </Link>
          </div>

          <dl className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {DADOS_OFICIAIS_CIDADE.map((dado) => (
              <div key={dado.rotulo} className="bg-surface p-6">
                <dt className="text-xs font-semibold text-ink-muted">
                  {dado.rotulo}
                </dt>
                <dd className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {dado.valor}
                </dd>
                <dd className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  {dado.detalhe}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* O que conhecer na cidade */}
        <section
          aria-labelledby="titulo-o-que-conhecer"
          className="border-b border-line py-12"
        >
          <div className="max-w-2xl">
            <h2
              id="titulo-o-que-conhecer"
              className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
            >
              O que conhecer em Assis Chateaubriand
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary sm:text-base">
              Espaços públicos de lazer, cultura e convivência que valem a
              visita — seja em um passeio de fim de semana ou na sua primeira
              passagem pela cidade.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {DESTAQUES_CONHECA_ASSIS.map((item) => (
              <article
                key={item.titulo}
                className="card-moderno flex flex-col overflow-hidden rounded-2xl border border-line bg-surface"
              >
                <div className="relative aspect-[16/9] w-full bg-subtle">
                  <Image
                    src={item.imagem}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-semibold text-accent">
                    {item.subtitulo}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-ink">
                    {item.titulo}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {item.descricao}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-3 pt-5">
                    <Link
                      href={`/servicos?q=${encodeURIComponent(item.buscaGuia)}`}
                      className="btn-sutil inline-flex min-h-[38px] items-center justify-center rounded-xl border border-line bg-page px-4 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                    >
                      Buscar no Guia de Serviços
                    </Link>
                    <Link
                      href="/mapa"
                      className="inline-flex min-h-[38px] items-center text-xs font-semibold text-accent hover:underline"
                    >
                      Abrir no mapa
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Nota de gastronomia e comércio */}
          <div className="mt-8 rounded-2xl border border-line bg-subtle/60 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
            <div className="max-w-2xl space-y-1.5">
              <h3 className="text-base font-bold text-ink">
                Gastronomia regional e comércio na Avenida Tupãssi
              </h3>
              <p className="text-sm leading-relaxed text-ink-secondary">
                A cidade é forte na produção de tilápia, na gastronomia de
                churrasco e costelão ao fogo de chão, e concentra restaurantes,
                lanchonetes, farmácias e lojas ao longo da Avenida Tupãssi e
                região central.
              </p>
            </div>
            <Link
              href="/servicos"
              className="btn-moderno mt-4 inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-accent-contrast hover:bg-accent-hover sm:mt-0"
            >
              Explorar locais avaliados
            </Link>
          </div>
        </section>

        {/* Como chegar e distâncias regionais */}
        <section
          aria-labelledby="titulo-como-chegar"
          className="border-b border-line py-12"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <div>
                <h2
                  id="titulo-como-chegar"
                  className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
                >
                  Como chegar a Assis Chateaubriand
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary sm:text-base">
                  O acesso rodoviário é feito por rodovias estaduais pavimentadas
                  que ligam o município aos principais polos do Oeste e Noroeste
                  do Paraná.
                </p>
              </div>

              <ul className="space-y-3">
                {RODOVIAS_DE_ACESSO.map((rodovia) => (
                  <li
                    key={rodovia.codigo}
                    className="rounded-xl border border-line bg-surface p-4"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-base font-bold text-accent">
                        {rodovia.codigo}
                      </span>
                      <span className="text-xs font-medium text-ink-muted">
                        {rodovia.ligacao}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                      {rodovia.descricao}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="rounded-xl border border-line bg-surface p-5">
                <h3 className="text-sm font-bold text-ink">
                  Aeroportos e transporte rodoviário
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  O aeroporto regional mais próximo fica em{" "}
                  <strong className="font-semibold text-ink">Toledo</strong> (a
                  cerca de 45 km). Para maior oferta de voos comerciais
                  regulares, visitantes e moradores utilizam o{" "}
                  <strong className="font-semibold text-ink">
                    Aeroporto de Cascavel
                  </strong>{" "}
                  (entre 65 e 70 km). A cidade também conta com o Terminal
                  Rodoviário na Avenida Tupã, 2030.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-line bg-surface">
                <div className="border-b border-line px-6 py-4">
                  <h3 className="text-base font-bold text-ink">
                    Distâncias rodoviárias aproximadas
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Referência partindo da sede de Assis Chateaubriand (podem
                    variar conforme o trajeto escolhido).
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-line bg-subtle/60 text-xs font-semibold text-ink-muted">
                        <th scope="col" className="px-6 py-3">
                          Cidade
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Distância
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Referência
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {DISTANCIAS_RODOVIARIAS.map((item) => (
                        <tr
                          key={item.cidade}
                          className="transition-colors hover:bg-subtle/40"
                        >
                          <td className="px-6 py-3.5 font-semibold text-ink">
                            {item.cidade}
                          </td>
                          <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-accent">
                            {item.distanciaKm}
                          </td>
                          <td className="px-6 py-3.5 text-xs text-ink-secondary">
                            {item.referencia}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Território: Distritos e Patrimônios + Eventos Tradicionais */}
        <section
          aria-labelledby="titulo-distritos-eventos"
          className="border-b border-line py-12"
        >
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Distritos */}
            <div className="space-y-5 lg:col-span-6">
              <div>
                <h2
                  id="titulo-distritos-eventos"
                  className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
                >
                  Sede, distritos e interior
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Além da área urbana central, o município é formado por
                  distritos oficiais e patrimônios rurais que têm papel central
                  na produção agrícola e na cultura local.
                </p>
              </div>

              <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                {DISTRITOS_E_LOCALIDADES.map((local) => (
                  <li key={local.nome} className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-ink">
                        {local.nome}
                      </h3>
                      <span className="rounded-md bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                        {local.classificacao}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {local.descricao}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Calendário de Eventos Tradicionais */}
            <div className="space-y-5 lg:col-span-6">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  Eventos tradicionais do calendário
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Principais celebrações recorrentes do município. Confirme as
                  datas exatas de cada edição nos canais oficiais da Prefeitura.
                </p>
              </div>

              <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                {EVENTOS_TRADICIONAIS.map((evento) => (
                  <li key={evento.nome} className="p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-bold text-ink">
                        {evento.nome}
                      </h3>
                      <span className="rounded-md bg-subtle px-2.5 py-0.5 text-xs font-semibold text-ink">
                        {evento.periodo}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-accent">
                      {evento.local}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {evento.descricao}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Perguntas frequentes (FAQ) */}
        <section aria-labelledby="titulo-faq-cidade" className="pt-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2
                id="titulo-faq-cidade"
                className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
              >
                Perguntas frequentes
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Respostas diretas para as dúvidas mais comuns de quem visita,
                estuda ou está se mudando para Assis Chateaubriand.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <Link
                  href="/utilidade-publica"
                  className="text-sm font-semibold text-accent hover:underline"
                >
                  Ver telefones úteis e serviços públicos
                </Link>
                <Link
                  href="/historia"
                  className="text-sm font-semibold text-accent hover:underline"
                >
                  Conhecer a história e os prefeitos da cidade
                </Link>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-8">
              {PERGUNTAS_FREQUENTES_CIDADE.map((item, idx) => (
                <details
                  key={item.pergunta}
                  open={idx === 0}
                  className="group rounded-2xl border border-line bg-surface open:border-accent/60"
                >
                  <summary className="flex list-none items-center justify-between gap-4 px-6 py-4 text-left text-base font-bold text-ink marker:hidden">
                    <span>{item.pergunta}</span>
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-page text-sm font-bold text-accent transition-transform duration-200 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <div className="border-t border-line px-6 py-4 text-sm leading-relaxed text-ink-secondary">
                    {item.resposta}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
