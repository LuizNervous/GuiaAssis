import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, aoExpirarSessao, apiRequest } from "@/lib/api";

function respostaJson(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("apiRequest", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("retorna os dados JSON em requisições bem-sucedidas", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(respostaJson({ ok: true }));

    const resultado = await apiRequest<{ ok: boolean }>("/pontos", {
      pularRefresh: true,
    });

    expect(resultado).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/pontos");
  });

  it("lança ApiError com status e mensagem retornada pela API", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      respostaJson({ mensagem: "Local não encontrado" }, 404),
    );

    await expect(
      apiRequest("/pontos/999", { pularRefresh: true }),
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      message: "Local não encontrado",
    } satisfies Partial<ApiError>);
  });

  it("usa mensagem padrão quando a resposta de erro não traz campo mensagem", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      respostaJson({ detalhe: "falha interna" }, 500),
    );

    await expect(
      apiRequest("/pontos", { pularRefresh: true }),
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 500,
      message: "Erro na requisição (HTTP 500).",
    } satisfies Partial<ApiError>);
  });

  it("tenta renovar sessão via /auth/refresh ao receber 401 e repete a chamada", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(respostaJson({ erro: "Expirado" }, 401))
      .mockResolvedValueOnce(respostaJson({ ok: true }, 200))
      .mockResolvedValueOnce(respostaJson({ usuario: { id: 1 } }, 200));

    const dados = await apiRequest<{ usuario: { id: number } }>("/usuario");

    expect(dados).toEqual({ usuario: { id: 1 } });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[1]?.[0]).toBe("/api/auth/refresh");
  });

  it("notifica ouvintes de sessão expirada quando o refresh falha", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(respostaJson({ erro: "Expirado" }, 401))
      .mockResolvedValueOnce(respostaJson({ erro: "Refresh inválido" }, 401));

    const aoExpirar = vi.fn();
    const cancelar = aoExpirarSessao(aoExpirar);

    try {
      await expect(apiRequest("/usuario")).rejects.toBeInstanceOf(ApiError);
      expect(aoExpirar).toHaveBeenCalledTimes(1);
    } finally {
      cancelar();
    }
  });
});
