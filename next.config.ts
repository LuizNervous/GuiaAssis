import type { NextConfig } from "next";

const apiDestino = (
  (process.env.NEXT_PUBLIC_API_URL &&
  /^https?:\/\//i.test(process.env.NEXT_PUBLIC_API_URL)
    ? process.env.NEXT_PUBLIC_API_URL
    : "") ||
  "https://guia-assis.onrender.com/api"
).replace(/\/$/, "");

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
