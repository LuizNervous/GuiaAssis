"use client";

import dynamic from "next/dynamic";
import type { Ponto } from "@/types";

const MapaInterativoDinamico = dynamic(
  () => import("./MapaInterativo").then((mod) => mod.MapaInterativo),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[calc(100dvh-65px)] items-center justify-center bg-page text-sm font-medium text-ink-muted">
        Carregando mapa interativo de Assis Chateaubriand...
      </div>
    ),
  },
);

export function MapaLoader({ pontosIniciais }: { pontosIniciais: Ponto[] }) {
  return <MapaInterativoDinamico pontosIniciais={pontosIniciais} />;
}
