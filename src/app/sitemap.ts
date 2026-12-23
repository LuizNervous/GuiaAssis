import type { MetadataRoute } from "next";
import { apiRequest } from "@/lib/api";
import { urlImagemPonto } from "@/lib/imagens";
import type { Ponto } from "@/types";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://guiaassis.vercel.app"
).replace(/\/$/, "");

function urlAbsolutaImagem(imagem: string | null): string | null {
  if (!imagem) return null;
  const url = urlImagemPonto(imagem);
  if (/^https?:\/\//i.test(url)) return url;
  return `${SITE_URL}${url.startsWith("/") ? url : `/${url}`}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const agora = new Date();

  const rotasFixas: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: agora,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/mapa`,
      lastModified: agora,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/servicos`,
      lastModified: agora,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/utilidade-publica`,
      lastModified: agora,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/cidade`,
      lastModified: agora,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/historia`,
      lastModified: agora,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/politicas-termos`,
      lastModified: agora,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  try {
    const pontos = await apiRequest<Ponto[]>("/pontos", {
      pularRefresh: true,
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10000),
    });

    if (!Array.isArray(pontos) || pontos.length === 0) {
      return rotasFixas;
    }

    const rotasPontos: MetadataRoute.Sitemap = pontos.map((ponto) => {
      const imagem = urlAbsolutaImagem(ponto.imagem);
      return {
        url: `${SITE_URL}/servicos/${ponto.id}`,
        lastModified: agora,
        changeFrequency: "weekly",
        priority: 0.8,
        ...(imagem ? { images: [imagem] } : {}),
      };
    });

    return [...rotasFixas, ...rotasPontos];
  } catch {
    // Fallback seguro para as páginas fixas se a API estiver indisponível
    return rotasFixas;
  }
}
