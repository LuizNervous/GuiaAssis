/**
 * Ponto central de monitoramento de erros de cliente.
 * Sempre registra no console e, se NEXT_PUBLIC_ERROR_ENDPOINT estiver
 * configurado, envia o relatório de forma assíncrona (sem bloquear a UI).
 * Também serve como ponto único para conectar um SDK como Sentry no futuro.
 */
export function registrarErro(
  erro: unknown,
  contexto: { origem: string; digest?: string },
) {
  console.error(`[GuiaAssis:${contexto.origem}]`, erro);

  if (typeof window === "undefined") return;
  const endpoint = process.env.NEXT_PUBLIC_ERROR_ENDPOINT?.trim();
  if (!endpoint) return;

  const mensagem =
    erro instanceof Error
      ? erro.message
      : typeof erro === "string"
        ? erro
        : "Erro desconhecido";
  const stack = erro instanceof Error ? erro.stack?.slice(0, 2000) : undefined;

  const payload = JSON.stringify({
    origem: contexto.origem,
    digest: contexto.digest,
    mensagem,
    stack,
    url: window.location.href,
    userAgent: navigator.userAgent,
    timestamp: new Date().toISOString(),
  });

  try {
    if (typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon(
        endpoint,
        new Blob([payload], { type: "application/json" }),
      );
      return;
    }
    void fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Nunca propaga falhas do monitoramento para o usuário
  }
}
