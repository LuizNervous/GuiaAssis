import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { BackToTop } from "@/components/BackToTop";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Providers } from "@/components/Providers";
import { WidgetsExternos } from "@/components/WidgetsExternos";
import "./globals.css";

const displayFont = Bricolage_Grotesque({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const bodyFont = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://guiaassis.vercel.app";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2563eb" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1321" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Guia Assis | Site Guia de Assis Chateaubriand - Mapa, Serviços e História",
    template: "%s | Guia Assis",
  },
  description:
    "Guia Assis: o guia digital completo de Assis Chateaubriand (PR). Explore o mapa interativo com gastronomia, turismo, farmácias, hospitais, serviços locais e história da cidade.",
  icons: {
    icon: [
      { url: "/imagens/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/imagens/icone.png", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "Guia Assis",
    statusBarStyle: "default",
  },
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "AAWEYCbb7zs89Vtk1JSYWXhjmghk9JSLWfhi9GL7OIA",
  },
  openGraph: {
    title: "Guia Assis — Guia de Assis Chateaubriand",
    description:
      "Mapa interativo, serviços, pontos turísticos e história de Assis Chateaubriand (PR).",
    url: SITE_URL,
    siteName: "Guia Assis",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "/imagens/Assis.png",
        width: 1200,
        height: 630,
        alt: "Vista de Assis Chateaubriand, Paraná",
      },
    ],
  },
};

const SCRIPT_PREFERENCIAS_INICIAIS = `
(function() {
  try {
    var temas = ["padrao","escuro","contraste","tricromacia","dicromacia","monocromacia"];
    var tema = localStorage.getItem("tema");
    if (tema && temas.indexOf(tema) !== -1) {
      document.documentElement.setAttribute("data-tema", tema);
    }
    var fonte = Number(localStorage.getItem("tamanhoFonte"));
    if (fonte >= 80 && fonte <= 150) {
      document.documentElement.style.fontSize = fonte + "%";
    }
  } catch (e) {}
})();
`;

const JSON_LD_ESTRUTURADO = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "Guia Assis",
      alternateName: "Site Guia de Assis Chateaubriand",
      url: `${SITE_URL}/`,
      inLanguage: "pt-BR",
      description:
        "Guia completo de Assis Chateaubriand (PR) com mapa interativo, gastronomia, turismo, farmácias, hospitais, serviços locais e história da cidade.",
    },
    {
      "@type": "Organization",
      name: "Guia Assis",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/imagens/icone.png`,
      email: "guia.assis.pr@gmail.com",
      areaServed: {
        "@type": "City",
        name: "Assis Chateaubriand",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Assis Chateaubriand",
          addressRegion: "PR",
          addressCountry: "BR",
        },
      },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${displayFont.variable} ${bodyFont.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: SCRIPT_PREFERENCIAS_INICIAIS }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(JSON_LD_ESTRUTURADO).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-page text-ink">
        <a
          href="#conteudo-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[1300] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-contrast"
        >
          Pular para o conteúdo principal
        </a>

        <Providers>
          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="h-[65px] w-full border-b border-line bg-surface"
              />
            }
          >
            <Header />
          </Suspense>
          <main id="conteudo-principal" className="flex-1">
            {children}
          </main>
          <Footer />
          <BackToTop />
          <Suspense fallback={null}>
            <MobileBottomNav />
          </Suspense>
          <CookieConsentBanner />
          <WidgetsExternos />
        </Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
