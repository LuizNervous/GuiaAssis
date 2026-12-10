export function urlImagemPonto(imagem?: string | null): string {
  if (!imagem) return "/imagens/placeholder.png";
  if (/^https?:\/\//i.test(imagem)) return imagem;
  if (imagem.startsWith("/")) return imagem;
  return `/imagens/pontos/${imagem}`;
}

export function urlFotoUsuario(fotoUrl?: string | null): string {
  if (!fotoUrl) return "/imagens/IUsuario.png";
  if (/^https?:\/\//i.test(fotoUrl) || fotoUrl.startsWith("/")) return fotoUrl;
  return `/imagens/${fotoUrl}`;
}
