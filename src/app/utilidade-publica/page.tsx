import type { Metadata } from "next";
import { UtilidadePublicaClient } from "@/components/UtilidadePublicaClient";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://guiaassis.vercel.app"
).replace(/\/$/, "");

export const metadata: Metadata = {
  title: "Telefones Úteis e Utilidade Pública",
  description:
    "Telefones de emergência (SAMU 192, Bombeiros 193, PM 190), hospitais, UBSs, Prefeitura, Câmara Municipal, Copel, Sanepar, Rodoviária e feriados municipais de Assis Chateaubriand (PR).",
  alternates: {
    canonical: "/utilidade-publica",
  },
  openGraph: {
    title: "Telefones Úteis e Utilidade Pública | Guia Assis",
    description:
      "Contatos verificados de emergência, saúde, prefeitura, Copel, Sanepar e serviços essenciais em Assis Chateaubriand (PR).",
    type: "website",
    images: ["/imagens/Assis.png"],
  },
};

const JSON_LD_UTILIDADE = {
  "@context": "https://schema.org",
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
      name: "Utilidade Pública",
      item: `${SITE_URL}/utilidade-publica`,
    },
  ],
};

export default function UtilidadePublicaPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(JSON_LD_UTILIDADE).replace(/</g, "\\u003c"),
        }}
      />
      <UtilidadePublicaClient />
    </>
  );
}
