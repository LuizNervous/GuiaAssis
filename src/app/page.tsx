import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BuscaRapidaHome } from "@/components/BuscaRapidaHome";
import { ChatbotIAssis } from "@/components/ChatbotIAssis";
import {
  HomeDestaquesCarregados,
  HomeDestaquesSkeleton,
} from "@/components/HomeDestaques";
import {
  CONTATOS_EMERGENCIA,
  DADOS_OFICIAIS_CIDADE,
} from "@/data/assisChateaubriand";

const METRICAS_HOME = DADOS_OFICIAIS_CIDADE.slice(0, 4);
const EMERGENCIA_HOME = CONTATOS_EMERGENCIA.slice(0, 4);

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero fotográfico panorâmico com busca rápida integrada */}
      <section className="relative isolate flex min-h-[76vh] w-full items-end overflow-hidden bg-[#0b162c] sm:min-h-[80vh]">
        <Image
          src="/imagens/Assis.png"
          alt="Vista panorâmica de Assis Chateaubriand, Paraná"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#081326]/95 via-[#081326]/65 to-[#081326]/25"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-24 pb-14 sm:px-6 sm:pb-16 lg:px-8">
          <div className="max-w-2xl space-y-5">
            <p className="anim-hero-1 text-sm font-medium text-sky-200">
              Oeste do Paraná · Vale do Piquiri · Cidade Morada Amiga
            </p>
            <h1 className="anim-hero-1 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Assis Chateaubriand
            </h1>
            <p className="anim-hero-2 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
              O guia digital de quem mora e de quem visita a cidade. Encontre
              serviços, rotas no mapa, telefones de utilidade pública, eventos e
              a história do município em um só lugar.
            </p>

            <BuscaRapidaHome />

            <div className="anim-hero-3 flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/mapa"
                className="btn-moderno inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#081326] shadow-sm hover:bg-sky-50 sm:w-auto"
              >
                Explorar o mapa interativo
              </Link>
              <Link
                href="/utilidade-publica"
                className="btn-sutil inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 sm:w-auto"
              >
                Telefones úteis e emergência
              </Link>
              <Link
                href="/cidade"
                className="btn-sutil inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 sm:w-auto"
              >
                Conheça Assis
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Faixa de dados oficiais da cidade (IBGE) */}
      <section
        aria-label="Dados oficiais de Assis Chateaubriand"
        className="border-b border-line bg-surface"
      >
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {METRICAS_HOME.map((metrica) => (
              <div key={metrica.rotulo} className="space-y-1">
                <dt className="text-xs font-semibold text-ink-muted">
                  {metrica.rotulo}
                </dt>
                <dd className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {metrica.valor}
                </dd>
                <dd className="text-xs leading-relaxed text-ink-secondary">
                  {metrica.detalhe}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Categorias e locais em destaque (carregados dinamicamente da API) */}
      <Suspense fallback={<HomeDestaquesSkeleton />}>
        <HomeDestaquesCarregados />
      </Suspense>

      {/* Guia prático: Para visitantes/moradores + Utilidade Pública */}
      <section
        aria-label="Guia da cidade e utilidade pública"
        className="border-y border-line bg-surface/70"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Coluna Conheça Assis & História */}
          <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-accent">
                Para visitantes e novos moradores
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Tudo o que você precisa saber sobre Assis Chateaubriand
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                Veja como chegar pelas rodovias PR-239, PR-486 e PR-317,
                distâncias para Toledo e Cascavel, áreas de lazer como o Horto
                Municipal, os distritos de Bragantina e Encantado d&apos;Oeste e
                o calendário da Expo Assis.
              </p>
              <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
                <Link
                  href="/cidade"
                  className="group rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                >
                  <span className="block text-sm font-bold text-ink group-hover:text-accent">
                    Conheça a cidade
                  </span>
                  <span className="mt-1 block text-xs text-ink-secondary">
                    Dados IBGE, parques, como chegar, distritos e FAQ.
                  </span>
                </Link>
                <Link
                  href="/historia"
                  className="group rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                >
                  <span className="block text-sm font-bold text-ink group-hover:text-accent">
                    História desde 1958
                  </span>
                  <span className="mt-1 block text-xs text-ink-secondary">
                    Pioneiros do Vale do Piquiri, escolas rurais e prefeitos.
                  </span>
                </Link>
              </div>
            </div>
          </div>

          {/* Coluna Utilidade Pública e Emergência */}
          <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:col-span-5">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-danger">
                Utilidade pública e emergência
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-ink">
                Telefones essenciais à mão
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Discagem rápida para emergências 24h, além de hospitais, UBSs,
                Prefeitura, Copel, Sanepar e Rodoviária.
              </p>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {EMERGENCIA_HOME.map((contato) => (
                  <a
                    key={contato.id}
                    href={contato.telefoneHref}
                    className="flex flex-col rounded-xl border border-line bg-page px-3.5 py-3 transition-colors hover:border-danger"
                  >
                    <span className="text-xs font-semibold text-ink-secondary">
                      {contato.nome.split("—")[0].trim()}
                    </span>
                    <span className="mt-0.5 font-display text-xl font-bold text-danger">
                      {contato.telefoneExibicao}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
              <span className="text-xs text-ink-muted">
                Prefeitura: (44) 3528-8455
              </span>
              <Link
                href="/utilidade-publica"
                className="text-sm font-semibold text-accent hover:underline"
              >
                Ver todos os telefones úteis
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Assistente virtual IAssis */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <ChatbotIAssis />
      </section>
    </div>
  );
}
