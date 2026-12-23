/**
 * Valida o parâmetro `?next=` pós-login, aceitando somente caminhos internos
 * relativos para evitar redirecionamentos abertos (open redirect).
 */
export function sanitizarDestinoPosLogin(
  nextParam: string | null | undefined,
  padrao = "/servicos",
): string {
  if (!nextParam) return padrao;
  const limpo = nextParam.trim();
  if (
    !limpo.startsWith("/") ||
    limpo.startsWith("//") ||
    limpo.includes("\\") ||
    /^\/login(?:[/?#]|$)/.test(limpo)
  ) {
    return padrao;
  }
  return limpo;
}

/**
 * Monta a URL de login preservando o caminho de retorno em `?next=...`
 * somente quando o destino é uma rota interna válida.
 */
export function montarUrlLogin(destino?: string | null): string {
  const destinoSeguro = sanitizarDestinoPosLogin(destino, "");
  if (!destinoSeguro) return "/login";
  return `/login?next=${encodeURIComponent(destinoSeguro)}`;
}
