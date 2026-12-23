import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Guia Assis — Assis Chateaubriand",
    short_name: "Guia Assis",
    description:
      "Guia digital completo de Assis Chateaubriand (PR) com mapa interativo, serviços, pontos turísticos, avaliações e história da cidade.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f7fb",
    theme_color: "#2563eb",
    lang: "pt-BR",
    orientation: "portrait-primary",
    categories: ["navigation", "travel", "lifestyle"],
    icons: [
      {
        src: "/imagens/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/imagens/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/imagens/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/imagens/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Mapa interativo",
        short_name: "Mapa",
        description: "Explorar locais e rotas em Assis Chateaubriand",
        url: "/mapa",
        icons: [{ src: "/imagens/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Guia de serviços",
        short_name: "Serviços",
        description: "Buscar comércios, farmácias, turismo e serviços",
        url: "/servicos",
        icons: [{ src: "/imagens/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Telefones úteis",
        short_name: "Utilidade",
        description: "Emergência, saúde, prefeitura, Copel e Sanepar",
        url: "/utilidade-publica",
        icons: [{ src: "/imagens/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Conheça Assis",
        short_name: "A Cidade",
        description: "Dados oficiais, turismo, como chegar e eventos",
        url: "/cidade",
        icons: [{ src: "/imagens/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
