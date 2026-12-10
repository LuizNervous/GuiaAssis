import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AvaliacaoPontoClient } from "@/components/AvaliacaoPontoClient";
import {
  ApiError,
  buscarPontoPorId,
  listarAvaliacoesDoPonto,
} from "@/lib/api";
import { urlImagemPonto } from "@/lib/imagens";
import type { AvaliacaoPonto, Ponto } from "@/types";

export async function generateMetadata({
  params,
}: PageProps<"/servicos/[id]">): Promise<Metadata> {
  const { id } = await params;

  try {
    const ponto = await buscarPontoPorId(id, 300);
    return {
      title: ponto.nome,
      description:
        ponto.descricao ||
        `${ponto.nome} (${ponto.categoria_nome}) em Assis Chateaubriand — veja endereço, rotas e avaliações no Guia Assis.`,
      alternates: {
        canonical: `/servicos/${id}`,
      },
      openGraph: {
        title: `${ponto.nome} | Guia Assis`,
        description: ponto.descricao || ponto.endereco,
        images: [urlImagemPonto(ponto.imagem)],
      },
    };
  } catch {
    return {
      title: "Detalhes do Local",
      description: "Veja informações, rotas e avaliações no Guia Assis.",
    };
  }
}

async function DetalhesPontoCarregado({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let ponto: Ponto;
  let avaliacoes: AvaliacaoPonto[] = [];

  try {
    ponto = await buscarPontoPorId(id, 120);
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 404) {
      notFound();
    }
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-line bg-surface p-8">
          <h1 className="text-xl font-bold text-ink">
            Não foi possível carregar este local agora
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Verifique sua conexão ou tente novamente em instantes.
          </p>
          <Link
            href="/servicos"
            className="mt-5 inline-flex rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
          >
            Voltar ao Guia de Serviços
          </Link>
        </div>
      </div>
    );
  }

  try {
    avaliacoes = await listarAvaliacoesDoPonto(id);
  } catch {
    avaliacoes = [];
  }

  return (
    <AvaliacaoPontoClient
      pontoInicial={ponto}
      avaliacoesIniciais={avaliacoes}
    />
  );
}

function DetalhesSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-5 w-48 animate-pulse rounded bg-subtle" />
      <div className="mt-6 h-80 animate-pulse rounded-2xl border border-line bg-surface" />
    </div>
  );
}

export default function ServicoDetalhePage({
  params,
}: PageProps<"/servicos/[id]">) {
  return (
    <Suspense fallback={<DetalhesSkeleton />}>
      <DetalhesPontoCarregado params={params} />
    </Suspense>
  );
}
