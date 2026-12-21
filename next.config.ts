import type { NextConfig } from "next";

const apiDestino = (
  (process.env.NEXT_PUBLIC_API_URL &&
  /^https?:\/\//i.test(process.env.NEXT_PUBLIC_API_URL)
    ? process.env.NEXT_PUBLIC_API_URL
    : "") ||
  "https://guia-assis.onrender.com/api"
).replace(/\/$/, "");

const apiOrigem = new URL(apiDestino).origin;

/**
 * Política de Segurança de Conteúdo em modo Report-Only (monitoramento sem
 * quebrar recursos de terceiros). Após validar em produção que não há bloqueios
 * legítimos, basta trocar o cabeçalho para "Content-Security-Policy".
 * Nota: 'unsafe-inline' atende ao script inline de preferências iniciais, JSON-LD
 * e estilos injetados pelos widgets; 'unsafe-eval' é exigido pelo WebGL do VLibras.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://vlibras.gov.br https://*.vlibras.gov.br https://translate.google.com https://translate.googleapis.com https://translate-pa.googleapis.com https://cdn.botpress.cloud https://files.bpcontent.cloud https://accounts.google.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://translate.googleapis.com https://www.gstatic.com https://accounts.google.com https://cdn.botpress.cloud https://files.bpcontent.cloud",
  "img-src 'self' data: blob: https://ik.imagekit.io https://lh3.googleusercontent.com https://tile.openstreetmap.org https://*.tile.openstreetmap.org https://vlibras.gov.br https://*.vlibras.gov.br https://www.gstatic.com https://translate.googleapis.com https://translate.google.com https://cdn.botpress.cloud https://files.bpcontent.cloud",
  "font-src 'self' data: https://fonts.gstatic.com https://cdn.botpress.cloud",
  `connect-src 'self' ${apiOrigem} https://vitals.vercel-insights.com https://va.vercel-scripts.com https://vlibras.gov.br https://*.vlibras.gov.br https://translate.googleapis.com https://translate-pa.googleapis.com https://cdn.botpress.cloud https://*.botpress.cloud https://files.bpcontent.cloud https://webchat.botpress.cloud wss://*.botpress.cloud https://accounts.google.com`,
  "frame-src 'self' https://accounts.google.com https://cdn.botpress.cloud https://webchat.botpress.cloud https://vlibras.gov.br https://*.vlibras.gov.br",
  "worker-src 'self' blob:",
  "media-src 'self' blob: https://vlibras.gov.br https://*.vlibras.gov.br",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ik.imagekit.io",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self)",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy-Report-Only",
            value: contentSecurityPolicy,
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/mapa/index.html", destination: "/mapa", permanent: true },
      { source: "/servicos/index.html", destination: "/servicos", permanent: true },
      { source: "/historia/index.html", destination: "/historia", permanent: true },
      { source: "/legal/index.html", destination: "/politicas-termos", permanent: true },
      { source: "/legal", destination: "/politicas-termos", permanent: true },
      { source: "/login/login.html", destination: "/login", permanent: true },
      { source: "/login/cadastro.html", destination: "/cadastro", permanent: true },
      {
        source: "/login/verificar-email.html",
        destination: "/verificar-email",
        permanent: true,
      },
      {
        source: "/login/recuperar-senha.html",
        destination: "/recuperar-senha",
        permanent: true,
      },
      { source: "/login/perfil.html", destination: "/perfil", permanent: true },
      { source: "/addPoint/index.html", destination: "/admin", permanent: true },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiDestino}/:path*`,
      },
    ];
  },
};

export default nextConfig;
