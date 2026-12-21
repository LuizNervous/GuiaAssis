import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/**
 * Cookie HttpOnly emitido pelo backend em Path=/.
 * Esta verificação na borda apenas bloqueia acessos sem sessão aparente,
 * redirecionando para /login?next=...; a validação real do token e do papel
 * de administrador continua sendo feita pelo backend.
 */
const COOKIE_SESSAO = "access_token";

export function proxy(request: NextRequest) {
  const temSessao = Boolean(request.cookies.get(COOKIE_SESSAO)?.value);
  if (temSessao) {
    return NextResponse.next();
  }

  const destinoLogin = new URL("/login", request.url);
  const caminhoOriginal = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  destinoLogin.searchParams.set("next", caminhoOriginal);

  return NextResponse.redirect(destinoLogin);
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/perfil", "/perfil/:path*"],
};
