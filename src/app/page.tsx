import Image from "next/image";
import Link from "next/link";
import { ChatbotIAssis } from "@/components/ChatbotIAssis";
import { ScrollReveal } from "@/components/ScrollReveal";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero fotográfico em tela cheia */}
      <section className="relative isolate flex min-h-[72vh] w-full items-end overflow-hidden bg-[#0b162c] sm:min-h-[78vh]">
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
          className="absolute inset-0 bg-gradient-to-t from-[#081326]/95 via-[#081326]/55 to-[#081326]/20"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-24 pb-14 sm:px-6 sm:pb-20 lg:px-8">
          <div className="max-w-2xl space-y-5">
            <p className="anim-hero-1 text-sm font-medium text-sky-200">
              Oeste do Paraná · Vale do Piquiri
            </p>
            <h1 className="anim-hero-1 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Assis Chateaubriand
            </h1>
            <p className="anim-hero-2 text-lg font-medium text-sky-100 sm:text-xl">
              O novo polo econômico do Oeste
            </p>
            <p className="anim-hero-2 max-w-xl text-base leading-relaxed text-white/85">
              Grande potência no ranking de empregos do Paraná e sede do maior
              frigorífico de suínos da América Latina. Encontre serviços, rotas,
              lazer e a história da cidade em um só lugar.
            </p>

            <div className="anim-hero-3 flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/mapa"
                className="btn-moderno group inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-sm hover:bg-accent-hover sm:w-auto"
              >
                <span>Explorar o mapa</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
              <Link
                href="/servicos"
                className="btn-sutil inline-flex min-h-[46px] w-full items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 sm:w-auto"
              >
                Guia de serviços
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Acessos diretos */}
      <section
        aria-label="Principais seções do guia"
        className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-6 border-y border-line py-10 md:grid-cols-3 md:gap-8">
          <ScrollReveal direcao="up" delayMs={0}>
            <Link
              href="/mapa"
              className="group flex h-full flex-col justify-between space-y-3 rounded-xl p-3 transition-all duration-300 hover:-translate-y-1 hover:bg-subtle/75"
            >
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-ink transition-colors group-hover:text-accent">
                  Mapa interativo
                </h2>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  Visualize pontos por categoria, ordene por distância com o
                  recurso Perto de mim e trace rotas no Google Maps ou Waze.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                <span>Abrir mapa</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
            </Link>
          </ScrollReveal>

          <ScrollReveal
            direcao="up"
            delayMs={90}
            className="border-t border-line pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8"
          >
            <Link
              href="/servicos"
              className="group flex h-full flex-col justify-between space-y-3 rounded-xl p-3 transition-all duration-300 hover:-translate-y-1 hover:bg-subtle/75"
            >
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-ink transition-colors group-hover:text-accent">
                  Guia de serviços
                </h2>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  Pesquise restaurantes, farmácias, hospitais, postos e praças
                  com avaliações reais e tags da comunidade.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                <span>Ver locais cadastrados</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
            </Link>
          </ScrollReveal>

          <ScrollReveal
            direcao="up"
            delayMs={180}
            className="border-t border-line pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8"
          >
            <Link
              href="/historia"
              className="group flex h-full flex-col justify-between space-y-3 rounded-xl p-3 transition-all duration-300 hover:-translate-y-1 hover:bg-subtle/75"
            >
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-ink transition-colors group-hover:text-accent">
                  História da cidade
                </h2>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  Conheça a trajetória desde 1958, os pioneiros do Vale do
                  Piquiri, as primeiras escolas e a galeria de prefeitos.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                <span>Ler história</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
            </Link>
          </ScrollReveal>
        </div>
      </section>

      {/* Assistente virtual IAssis */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <ScrollReveal direcao="scale">
          <ChatbotIAssis />
        </ScrollReveal>
      </section>
    </div>
  );
}
