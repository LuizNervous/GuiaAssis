import type { Metadata } from "next";
import { Suspense } from "react";
import { PoliticasTermosClient } from "@/components/PoliticasTermosClient";

export const metadata: Metadata = {
  title: "Termos de Uso e Política de Privacidade",
  description:
    "Leia os Termos de Uso e a Política de Privacidade do Guia Assis de forma clara e direta. Saiba como seus dados são tratados, seus direitos pela LGPD e as regras de uso da plataforma.",
  alternates: {
    canonical: "/politicas-termos",
  },
  openGraph: {
    title: "Termos de Uso e Política de Privacidade | Guia Assis",
    description:
      "Transparência de verdade: regras de uso, privacidade, dados coletados e direitos do usuário no Guia Assis.",
    images: ["/imagens/Assis.png"],
  },
};

export default function PoliticasTermosPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-ink-muted sm:px-6 lg:px-8">
          Carregando documentos de transparência...
        </div>
      }
    >
      <PoliticasTermosClient />
    </Suspense>
  );
}
