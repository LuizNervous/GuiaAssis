import type {
  AvaliacaoPonto,
  AvaliacaoUsuario,
  PayloadSugestaoPonto,
  Ponto,
  RespostaAuth,
  Usuario,
} from "@/types";

const API_SERVER_URL = (
  process.env.API_INTERNAL_URL ||
  (process.env.NEXT_PUBLIC_API_URL &&
  /^https?:\/\//i.test(process.env.NEXT_PUBLIC_API_URL)
    ? process.env.NEXT_PUBLIC_API_URL
    : "") ||
  "https://guia-assis.onrender.com/api"
).replace(/\/$/, "");

export const API_URL =
  typeof window === "undefined" ? API_SERVER_URL : "/api";

function obterBaseApi(): string {
  return typeof window === "undefined" ? API_SERVER_URL : "/api";
}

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
  pularRefresh?: boolean;
  next?: NextFetchRequestConfig;
}

const ROTAS_SEM_REFRESH = [
  "/login",
  "/google",
  "/auth/refresh",
  "/auth/logout",
];

let promessaRefreshEmAndamento: Promise<boolean> | null = null;
const listenersSessaoExpirada = new Set<() => void>();

export function aoExpirarSessao(callback: () => void): () => void {
  listenersSessaoExpirada.add(callback);
  return () => {
    listenersSessaoExpirada.delete(callback);
  };
}

function notificarSessaoExpirada() {
  listenersSessaoExpirada.forEach((callback) => {
    try {
      callback();
    } catch {
      // Ignora falhas isoladas de listeners
    }
  });
}

export async function renovarSessao(): Promise<boolean> {
  if (typeof window === "undefined") return false;

  if (promessaRefreshEmAndamento) {
    return promessaRefreshEmAndamento;
  }

  promessaRefreshEmAndamento = (async () => {
    try {
      const resposta = await fetch(`${obterBaseApi()}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });
      return resposta.ok;
    } catch {
      return false;
    } finally {
      promessaRefreshEmAndamento = null;
    }
  })();

  return promessaRefreshEmAndamento;
}

async function executarFetch(
  endpoint: string,
  opcoes: RequestOptions,
): Promise<Response> {
  const { body, headers, pularRefresh: _pularRefresh, ...rest } = opcoes;
  void _pularRefresh;

  const cabecalhos = new Headers(headers);
  const ehFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  if (body !== undefined && !ehFormData && !cabecalhos.has("Content-Type")) {
    cabecalhos.set("Content-Type", "application/json");
  }

  const ehCliente = typeof window !== "undefined";

  return fetch(`${obterBaseApi()}${endpoint}`, {
    ...rest,
    ...(ehCliente ? { credentials: rest.credentials ?? "include" } : {}),
    headers: cabecalhos,
    body:
      body === undefined
        ? undefined
        : ehFormData
          ? (body as FormData)
          : JSON.stringify(body),
  });
}

export async function apiRequest<T>(
  caminho: string,
  opcoes: RequestOptions = {},
): Promise<T> {
  const endpoint = caminho.startsWith("/") ? caminho : `/${caminho}`;
  const devePularRefresh =
    opcoes.pularRefresh === true ||
    typeof window === "undefined" ||
    ROTAS_SEM_REFRESH.some(
      (rota) => endpoint === rota || endpoint.startsWith(`${rota}?`),
    );

  let resposta = await executarFetch(endpoint, opcoes);

  if (resposta.status === 401 && !devePularRefresh) {
    const renovado = await renovarSessao();
    if (renovado) {
      resposta = await executarFetch(endpoint, opcoes);
    } else {
      notificarSessaoExpirada();
    }
  }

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
    pularRefresh: true,
    next: { revalidate },
  });
}

export function buscarPontoPorId(id: number | string, revalidate = 300) {
  return apiRequest<Ponto>(`/pontos/${id}`, {
    pularRefresh: true,
    next: { revalidate },
  });
}

export function listarAvaliacoesDoPonto(id: number | string) {
  return apiRequest<AvaliacaoPonto[]>(`/pontos/${id}/avaliacoes`, {
    pularRefresh: true,
    cache: "no-store",
  });
}

export function enviarSugestaoPonto(payload: PayloadSugestaoPonto) {
  return apiRequest<{ mensagem?: string; id?: number }>("/sugestoes", {
    method: "POST",
    body: payload,
    pularRefresh: true,
    cache: "no-store",
  });
}

// --- Autenticação (via cookies HttpOnly) ---

export function fazerLogin(email: string, senha: string) {
  return apiRequest<RespostaAuth>("/login", {
    method: "POST",
    body: { email, senha },
    pularRefresh: true,
  });
}

export function fazerLoginGoogle(credential: string) {
  return apiRequest<RespostaAuth>("/google", {
    method: "POST",
    body: { credential },
    pularRefresh: true,
  });
}

export function fazerLogout() {
  return apiRequest<{ mensagem?: string }>("/auth/logout", {
    method: "POST",
    pularRefresh: true,
    cache: "no-store",
  });
}

// --- Usuário Autenticado ---

export function buscarUsuarioAtual() {
  return apiRequest<{ usuario: Usuario }>("/usuario", {
    cache: "no-store",
  });
}

export async function listarFavoritosUsuario(): Promise<Ponto[]> {
  const dados = await apiRequest<Ponto[] | { favoritos: Ponto[] }>(
    "/usuario/favoritos",
    {
      cache: "no-store",
    },
  );
  return Array.isArray(dados) ? dados : dados.favoritos || [];
}

export async function listarAvaliacoesUsuario(): Promise<AvaliacaoUsuario[]> {
  const dados = await apiRequest<
    AvaliacaoUsuario[] | { avaliacoes: AvaliacaoUsuario[] }
  >("/usuario/avaliacoes", {
    cache: "no-store",
  });
  return Array.isArray(dados) ? dados : dados.avaliacoes || [];
}

export function verificarAdmin() {
  return apiRequest<{ admin: boolean }>("/admin/verificar", {
    cache: "no-store",
  });
}
