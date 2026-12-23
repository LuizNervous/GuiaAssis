"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const SUGESTOES_RAPIDAS = [
  "Farmácia",
  "Restaurante",
  "Hospital",
  "Praça",
  "Posto",
];

export function BuscaRapidaHome() {
  const router = useRouter();
  const [termo, setTermo] = useState("");

  function aoEnviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const limpo = termo.trim();
    if (!limpo) {
      router.push("/servicos");
      return;
    }
    router.push(`/servicos?q=${encodeURIComponent(limpo)}`);
  }

  return (
    <div className="anim-hero-3 space-y-2.5 pt-2">
      <form
        onSubmit={aoEnviar}
        role="search"
        aria-label="Buscar locais e serviços em Assis Chateaubriand"
        className="flex flex-col gap-2 rounded-2xl border border-white/25 bg-[#081326]/75 p-2 backdrop-blur-md sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <label htmlFor="busca-rapida-home" className="sr-only">
            O que você procura em Assis Chateaubriand?
          </label>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sky-200/80"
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
            id="busca-rapida-home"
            type="search"
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            placeholder="Busque farmácias, restaurantes, UBS, praças..."
            className="min-h-[44px] w-full rounded-xl bg-transparent py-2 pr-3 pl-10 text-sm text-white placeholder:text-white/70 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="btn-moderno inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
        >
          Buscar no guia
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-1.5 text-xs text-white/80">
        <span className="mr-1 font-medium text-sky-200/90">Populares:</span>
        {SUGESTOES_RAPIDAS.map((sugestao) => (
          <button
            key={sugestao}
            type="button"
            onClick={() =>
              router.push(`/servicos?q=${encodeURIComponent(sugestao)}`)
            }
            className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-white/20"
          >
            {sugestao}
          </button>
        ))}
      </div>
    </div>
  );
}
