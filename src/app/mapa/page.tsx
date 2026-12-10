import type { Metadata } from "next";
import { Suspense } from "react";
import { MapaLoader } from "@/components/MapaLoader";
import { listarPontos } from "@/lib/api";
import type { Ponto } from "@/types";

export const metadata: Metadata = {
  title: "Mapa Interativo",
  description:
    "Explore o mapa interativo de Assis Chateaubriand (PR) com busca em tempo real, filtros por categoria, favoritos, geolocalização Perto de mim e rotas no Google Maps e Waze.",
  alternates: {
    canonical: "/mapa",
  },
};

async function MapaCarregado() {
  let pontos: Ponto[] = [];
  try {
    pontos = await listarPontos(300);
  } catch {
    pontos = [];
  }
  return <MapaLoader pontosIniciais={pontos} />;
}

export default function MapaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100dvh-65px)] items-center justify-center bg-page text-sm font-medium text-ink-muted">
          Carregando mapa interativo de Assis Chateaubriand...
        </div>
      }
    >
      <MapaCarregado />
    </Suspense>
  );
}
