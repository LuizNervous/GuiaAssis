"use client";

import Image from "next/image";
import { useState } from "react";

interface FotoHistoria {
  src: string;
  alt: string;
  titulo: string;
  legenda: string;
}

const FOTOS_CARROSSEL: FotoHistoria[] = [
  {
    src: "/imagens/Assis.png",
    alt: "Vista panorâmica de Assis Chateaubriand",
    titulo: "Vista panorâmica",
    legenda: "Horizonte urbano de Assis Chateaubriand no Oeste do Paraná",
  },
  {
    src: "/imagens/assis2.png",
    alt: "Registro urbano de Assis Chateaubriand",
    titulo: "Vias e cotidiano",
    legenda: "Crescimento urbano e avenidas centrais da cidade",
  },
  {
    src: "/imagens/assis3.png",
    alt: "Paisagem de Assis Chateaubriand no Vale do Piquiri",
    titulo: "Vale do Piquiri",
    legenda: "Região fértil de terra roxa que atraiu os pioneiros",
  },
  {
    src: "/imagens/pontos/praca_pioneiros.jpg",
    alt: "Praça dos Pioneiros em Assis Chateaubriand",
    titulo: "Praça dos Pioneiros",
    legenda: "Homenagem às famílias que desbravaram o município",
  },
  {
    src: "/imagens/pontos/teatro_municipal.jpg",
    alt: "Teatro Municipal de Assis Chateaubriand",
    titulo: "Teatro Municipal",
    legenda: "Palco da cultura e dos eventos artísticos da cidade",
  },
  {
    src: "/imagens/pontos/horto.jpg",
    alt: "Horto Municipal de Assis Chateaubriand",
    titulo: "Horto Municipal",
    legenda: "Área verde preservada de lazer e convivência",
  },
  {
    src: "/imagens/pontos/praca_americas.jpg",
    alt: "Praça das Américas em Assis Chateaubriand",
    titulo: "Praça das Américas",
    legenda: "Um dos pontos de encontro tradicionais da comunidade",
  },
  {
    src: "/imagens/pontos/praca_carmo.jpg",
    alt: "Praça Nossa Senhora do Carmo",
    titulo: "Praça do Carmo",
    legenda: "Espaço histórico no coração de Assis Chateaubriand",
  },
];

export function HistoriaCarrossel() {
  const [pausadoManual, setPausadoManual] = useState(false);
  const [fotoFocada, setFotoFocada] = useState<string | null>(null);

  // Duplicamos a lista para criar o loop contínuo sem cortes indo para a direita
  const itensLoop = [...FOTOS_CARROSSEL, ...FOTOS_CARROSSEL];

  return (
    <section
      aria-label="Galeria em carrossel de Assis Chateaubriand"
      className="mt-10 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-ink-muted">
          {fotoFocada
            ? `Pausado em: ${fotoFocada}`
            : pausadoManual
              ? "Carrossel pausado"
              : "Passe o mouse sobre uma foto para pausar e ver em destaque"}
        </p>

        <button
          type="button"
          onClick={() => setPausadoManual((v) => !v)}
          aria-pressed={pausadoManual}
          className="btn-sutil inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
        >
          <span aria-hidden="true">{pausadoManual ? "▶" : "❚❚"}</span>
          <span>{pausadoManual ? "Retomar" : "Pausar"}</span>
        </button>
      </div>

      {/* Viewport do carrossel com fade nas bordas */}
      <div
        className="historia-marquee-wrap relative overflow-hidden py-4"
        onMouseLeave={() => setFotoFocada(null)}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-8 sm:w-16"
          style={{
            background:
              "linear-gradient(to right, var(--bg-page), transparent)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-8 sm:w-16"
          style={{
            background:
              "linear-gradient(to left, var(--bg-page), transparent)",
          }}
        />

        <div
          className={`historia-marquee-track gap-5 ${
            pausadoManual ? "pausado" : ""
          }`}
        >
          {itensLoop.map((foto, idx) => {
            const duplicata = idx >= FOTOS_CARROSSEL.length;
            return (
              <figure
                key={`${foto.src}-${idx}`}
                aria-hidden={duplicata}
                onMouseEnter={() => setFotoFocada(foto.titulo)}
                onClick={() => setPausadoManual((v) => !v)}
                className="historia-slide group relative w-[270px] shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-line bg-surface sm:w-[330px]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-subtle">
                  <Image
                    src={foto.src}
                    alt={duplicata ? "" : foto.alt}
                    fill
                    priority={idx < 3}
                    sizes="330px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                </div>
                <figcaption className="p-4">
                  <p className="text-sm font-bold text-ink transition-colors group-hover:text-accent">
                    {foto.titulo}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                    {foto.legenda}
                  </p>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
