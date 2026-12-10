import type {
  AvaliacaoPonto,
  AvaliacaoUsuario,
  Ponto,
  RespostaAuth,
  Usuario,
} from "@/types";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://guia-assis.onrender.com/api"
).replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  dados: Record<string, unknown> | null;

  constructor(
    mensagem: string,
    status: number,
    dados: Record<string, unknown> | null = null,
  ) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
    this.dados = dados;
  }
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  token?: string | null;
  next?: NextFetchRequestConfig;
}

export function obterTokenLocal(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("token");
}

export async function apiRequest<T>(
  caminho: string,
  opcoes: RequestOptions = {},
): Promise<T> {
  const { body, token, headers, ...rest } = opcoes;
  const endpoint = caminho.startsWith("/") ? caminho : `/${caminho}`;

  const cabecalhos = new Headers(headers);
  const ehFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  if (body !== undefined && !ehFormData && !cabecalhos.has("Content-Type")) {
    cabecalhos.set("Content-Type", "application/json");
  }

  const tokenFinal = token !== undefined ? token : obterTokenLocal();
  if (tokenFinal) {
    cabecalhos.set("Authorization", `Bearer ${tokenFinal}`);
  }

  const resposta = await fetch(`${API_URL}${endpoint}`, {
    ...rest,
    headers: cabecalhos,
    body:
      body === undefined
        ? undefined
        : ehFormData
          ? (body as FormData)
          : JSON.stringify(body),
  });

  const texto = await resposta.text();
  let dados: unknown = null;

  if (texto) {
    try {
      dados = JSON.parse(texto);
    } catch {
      dados = { mensagem: texto };
    }
  }

  if (!resposta.ok) {
    const objetoErro =
      dados && typeof dados === "object"
        ? (dados as Record<string, unknown>)
        : null;
    const mensagem =
      typeof objetoErro?.mensagem === "string"
        ? objetoErro.mensagem
        : `Erro na requisição (HTTP ${resposta.status}).`;
    throw new ApiError(mensagem, resposta.status, objetoErro);
  }

  return dados as T;
}

// --- Endpoints Públicos ---

export function listarPontos(revalidate = 300) {
  return apiRequest<Ponto[]>("/pontos", {
    token: null,
    next: { revalidate },
  });
}

export function buscarPontoPorId(id: number | string, revalidate = 300) {
  return apiRequest<Ponto>(`/pontos/${id}`, {
    token: null,
    next: { revalidate },
  });
}

export function listarAvaliacoesDoPonto(id: number | string) {
  return apiRequest<AvaliacaoPonto[]>(`/pontos/${id}/avaliacoes`, {
    token: null,
    cache: "no-store",
  });
}

// --- Autenticação ---

export function fazerLogin(email: string, senha: string) {
  return apiRequest<RespostaAuth>("/login", {
    method: "POST",
    body: { email, senha },
    token: null,
  });
}

export function fazerLoginGoogle(credential: string) {
  return apiRequest<RespostaAuth>("/google", {
    method: "POST",
    body: { credential },
    token: null,
  });
}

// --- Usuário Autenticado ---

export function buscarUsuarioAtual(token?: string | null) {
  return apiRequest<{ usuario: Usuario }>("/usuario", {
    token,
    cache: "no-store",
  });
}

export async function listarFavoritosUsuario(
  token?: string | null,
): Promise<Ponto[]> {
  const dados = await apiRequest<Ponto[] | { favoritos: Ponto[] }>(
    "/usuario/favoritos",
    {
      token,
      cache: "no-store",
    },
  );
  return Array.isArray(dados) ? dados : dados.favoritos || [];
}

export async function listarAvaliacoesUsuario(
  token?: string | null,
): Promise<AvaliacaoUsuario[]> {
  const dados = await apiRequest<
    AvaliacaoUsuario[] | { avaliacoes: AvaliacaoUsuario[] }
  >("/usuario/avaliacoes", {
    token,
    cache: "no-store",
  });
  return Array.isArray(dados) ? dados : dados.avaliacoes || [];
}

export function verificarAdmin(token?: string | null) {
  return apiRequest<{ admin: boolean }>("/admin/verificar", {
    token,
    cache: "no-store",
  });
}
