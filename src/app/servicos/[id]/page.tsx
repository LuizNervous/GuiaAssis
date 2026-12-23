import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AvaliacaoPontoClient } from "@/components/AvaliacaoPontoClient";
import {
  ApiError,
  buscarPontoPorId,
  listarAvaliacoesDoPonto,
  listarPontos,
} from "@/lib/api";
import { urlImagemPonto } from "@/lib/imagens";
import {
  extrairFaixasHorario,
  normalizarSiteOuInstagram,
  selecionarLocaisRelacionados,
  textoOpcionalLimpo,
  type PontoRelacionado,
} from "@/lib/pontoUtils";
import type { AvaliacaoPonto, Ponto } from "@/types";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://guiaassis.vercel.app"
).replace(/\/$/, "");

function urlAbsolutaImagem(imagem: string | null): string {
  const url = urlImagemPonto(imagem);
  if (/^https?:\/\//i.test(url)) return url;
  return `${SITE_URL}${url.startsWith("/") ? url : `/${url}`}`;
}

function montarJsonLdPonto(ponto: Ponto) {
  const categoriaNormalizada = (ponto.categoria_nome || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  const ehTurismo = /(turism|lazer|praca|parque|monumento|cultur|museu)/.test(
    categoriaNormalizada,
  );

  const lat = Number(ponto.latitude);
  const lng = Number(ponto.longitude);
  const temGeo =
    Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0);

  const totalAvaliacoes = Number(ponto.total_avaliacoes) || 0;
  const mediaNota = Number(ponto.media_nota) || 0;
  const urlPonto = `${SITE_URL}/servicos/${ponto.id}`;
  const telefoneJsonLd =
    textoOpcionalLimpo(ponto.telefone) ?? textoOpcionalLimpo(ponto.whatsapp);
  const faixasHorario = extrairFaixasHorario(ponto.horario_funcionamento);
  const siteInfo = normalizarSiteOuInstagram(ponto.site_ou_instagram);
  const bairroLimpo = textoOpcionalLimpo(ponto.bairro);
  const streetAddressComBairro =
    bairroLimpo &&
    !ponto.endereco.toLowerCase().includes(bairroLimpo.toLowerCase())
      ? `${ponto.endereco} — ${bairroLimpo}`
      : ponto.endereco;

  const entidadeLocal: Record<string, unknown> = {
    "@type": ehTurismo ? "TouristAttraction" : "LocalBusiness",
    name: ponto.nome,
    url: urlPonto,
    image: urlAbsolutaImagem(ponto.imagem),
    ...(ponto.descricao ? { description: ponto.descricao } : {}),
    ...(telefoneJsonLd ? { telephone: telefoneJsonLd } : {}),
    ...(faixasHorario.length > 0
      ? {
          openingHours:
            faixasHorario.length === 1 ? faixasHorario[0] : faixasHorario,
        }
      : {}),
    ...(siteInfo ? { sameAs: siteInfo.href } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: streetAddressComBairro,
      addressLocality: "Assis Chateaubriand",
      addressRegion: "PR",
      addressCountry: "BR",
    },
    ...(temGeo
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: lat,
            longitude: lng,
          },
        }
      : {}),
    ...(totalAvaliacoes > 0 && mediaNota > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(mediaNota.toFixed(1)),
            reviewCount: totalAvaliacoes,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };

  const breadcrumb = {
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
        name: "Guia de Serviços",
        item: `${SITE_URL}/servicos`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: ponto.nome,
        item: urlPonto,
      },
    ],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [entidadeLocal, breadcrumb],
  };
}

export async function generateMetadata({
  params,
}: PageProps<"/servicos/[id]">): Promise<Metadata> {
  const { id } = await params;

  try {
    const ponto = await buscarPontoPorId(id, 300);
    const contextoLocal = [
      ponto.subcategoria || ponto.categoria_nome,
      ponto.bairro,
    ]
      .filter(Boolean)
      .join(" · ");
    return {
      title: ponto.nome,
      description:
        ponto.descricao ||
        `${ponto.nome}${contextoLocal ? ` (${contextoLocal})` : ""} em Assis Chateaubriand — veja endereço, contato, horários, rotas e avaliações no Guia Assis.`,
      alternates: {
        canonical: `/servicos/${id}`,
      },
      openGraph: {
        title: `${ponto.nome} | Guia Assis`,
        description: ponto.descricao || ponto.endereco,
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: `${ponto.nome} | Guia Assis`,
        description: ponto.descricao || ponto.endereco,
      },
    };
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 404) {
      return {
        title: "Local não encontrado",
        robots: { index: false, follow: false },
      };
    }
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
  let locaisRelacionados: PontoRelacionado[] = [];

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

  const [resAvaliacoes, resPontos] = await Promise.allSettled([
    listarAvaliacoesDoPonto(id),
    listarPontos(300),
  ]);

  if (resAvaliacoes.status === "fulfilled") {
    avaliacoes = resAvaliacoes.value;
  }

  if (resPontos.status === "fulfilled" && Array.isArray(resPontos.value)) {
    locaisRelacionados = selecionarLocaisRelacionados(
      ponto,
      resPontos.value,
      4,
    );
  }

  const jsonLd = montarJsonLdPonto(ponto);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <AvaliacaoPontoClient
        pontoInicial={ponto}
        avaliacoesIniciais={avaliacoes}
        locaisRelacionados={locaisRelacionados}
      />
    </>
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
