# Guia Assis

Guia digital de **Assis Chateaubriand (PR)** construído com **Next.js 16 (App Router + Turbopack)**, **React 19**, **TypeScript** e **Tailwind CSS v4**. Reúne mapa interativo (Leaflet + MarkerCluster), guia de serviços com avaliações e favoritos, história da cidade, painel administrativo e foco em acessibilidade.

## Funcionalidades principais

- **Mapa interativo (`/mapa`)**: busca em tempo real, filtros por categoria e favoritos, geolocalização (*Perto de mim*), rotas no Google Maps e Waze.
- **Guia de serviços (`/servicos` e `/servicos/[id]`)**: listagem filtrável, avaliação por estrelas e tags, compartilhamento nativo, imagem Open Graph dinâmica e JSON-LD (`LocalBusiness` / `TouristAttraction` + `BreadcrumbList`).
- **Autenticação e segurança**: sessão por cookies `HttpOnly` (`access_token` e `refresh_token`), renovação automática de sessão, login com Google OAuth, proteção de rotas na borda (`src/proxy.ts`), cabeçalhos de segurança (`HSTS`, `X-Frame-Options`, `CSP Report-Only`) e proteção contra *open redirect*.
- **Acessibilidade e LGPD**: 6 temas (claro, escuro, alto contraste e 3 modos para daltonismo), ajuste de fonte (80%–150%), VLibras, Google Tradutor e Chatbot IAssis condicionados ao consentimento de cookies.
- **PWA e SEO**: `manifest.webmanifest`, ícones dedicados (192, 512 e Apple Touch Icon), `robots.txt` e `sitemap.xml` dinâmico com todos os locais cadastrados.

## Requisitos e variáveis de ambiente

- Node.js **22+** e npm.
- Copie `.env.example` para `.env.local` e preencha os valores:

| Variável | Descrição |
| --- | --- |
| `API_INTERNAL_URL` | URL base da API usada no servidor (SSR e proxy `/api/*`). |
| `NEXT_PUBLIC_API_URL` | URL base pública da API (fallback para o rewrite). |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Client ID OAuth do Google para o botão de login (opcional). |
| `NEXT_PUBLIC_SITE_URL` | URL pública do site usada em canonical, sitemap, JSON-LD e Open Graph. |
| `NEXT_PUBLIC_ERROR_ENDPOINT` | Endpoint opcional para receber relatórios de erro do cliente (via `sendBeacon`). |

## Scripts disponíveis

```bash
npm run dev          # Servidor de desenvolvimento (Turbopack)
npm run build        # Build otimizado de produção
npm run start        # Sobe o build de produção localmente
npm run lint         # Análise estática com ESLint
npm run typecheck    # Verificação de tipos TypeScript (tsc --noEmit)
npm test             # Executa a suíte de testes unitários e de componentes (Vitest)
npm run test:watch   # Vitest em modo interativo
npm run format       # Formata o código com Prettier
npm run format:check # Verifica formatação sem alterar arquivos
```

## Estrutura do projeto

```text
src/
├── proxy.ts                   # Proteção de /admin e /perfil na borda (Next 16)
├── app/                       # Rotas App Router, loading, error, not-found, manifest, sitemap, OG dinâmica
├── components/
│   ├── admin/                 # Painel administrativo (pontos, categorias, usuários, avaliações, auditoria)
│   ├── auth/                  # Login, cadastro, verificação de e-mail e recuperação de senha
│   ├── politicas/             # Termos de Uso e Política de Privacidade modularizados
│   └── ...                    # Mapa, Serviços, Perfil, Acessibilidade, LGPD, Navegação
├── contexts/                  # Auth, Accessibility, Consent (LGPD) e Toast
├── lib/                       # Cliente API, utilitários do mapa, imagens, monitoramento e redirecionamento
└── types/                     # Tipagens compartilhadas
```

## CI e Deploy

- O workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) executa automaticamente `lint`, `typecheck`, `test` e `build` em todo push ou Pull Request para `main`.
- Hospedado na **Vercel** com `@vercel/analytics` e `@vercel/speed-insights` integrados.
