import type { Metadata } from "next";
import { Suspense } from "react";
import { ServicosClient } from "@/components/ServicosClient";
import { listarPontos } from "@/lib/api";
import type { Ponto } from "@/types";

export const metadata: Metadata = {
  title: "Guia de Serviços",
  description:
    "Explore restaurantes, farmácias, hospitais, postos de combustível, turismo e serviços locais de Assis Chateaubriand com notas e avaliações da comunidade.",
  alternates: {
    canonical: "/servicos",
  },
};

async function ServicosCarregados() {
  let pontos: Ponto[] = [];
  let erroInicial = false;

  try {
    pontos = await listarPontos(300);
  } catch {
    erroInicial = true;
  }

  return <ServicosClient pontosIniciais={pontos} erroInicial={erroInicial} />;
}

function ServicosSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="skeleton-shimmer h-9 w-56 rounded-lg" />
      <div className="skeleton-shimmer mt-3 h-5 w-96 max-w-full rounded-lg" />
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="skeleton-shimmer h-80 rounded-2xl border border-line"
          />
        ))}
      </div>
    </div>
  );
}

export default function ServicosPage() {
  return (
    <Suspense fallback={<ServicosSkeleton />}>
      <ServicosCarregados />
    </Suspense>
  );
}
