import { apiRequest } from "@/lib/api";
import type { Categoria } from "@/types";

export interface AdminVerificado {
  id: number;
  nome: string;
  email: string;
  tem_senha: boolean;
}

export interface ResumoAdminCompleto {
  total_pontos: number;
  categorias_em_uso: number;
  total_categorias: number;
  total_avaliacoes: number;
  media_avaliacoes: number;
  total_usuarios: number;
  total_admins: number;
  total_bloqueados: number;
  total_pendentes: number;
}

export interface UsuarioAdminDetalhado {
  id: number;
  nome: string;
  email: string;
  foto_url: string | null;
  eh_admin: boolean;
  email_verificado: boolean;
  bloqueado: boolean;
  bloqueado_em: string | null;
  motivo_bloqueio: string | null;
  criado_em: string | null;
  tem_senha: boolean;
  tem_google: boolean;
  total_avaliacoes: number;
  total_favoritos: number;
}

export interface AvaliacaoAdmin {
  id: number;
  id_ponto: number;
  id_usuario: number;
  nota: number;
  tags: string | null;
  ponto_nome: string;
  categoria_nome: string;
  usuario_nome: string;
  usuario_email: string;
  usuario_bloqueado: boolean;
}

export interface LogAuditoria {
  id: number;
  id_admin: number | null;
  admin_nome: string | null;
  admin_email: string | null;
  acao: string;
  alvo_tipo: "usuario" | "ponto" | "categoria" | "avaliacao";
  alvo_id: number | null;
  detalhes: string | null;
  ip: string | null;
  criado_em: string;
}

export interface RespostaPaginada<T> {
  itens: T[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}

export const ACOES_AUDITORIA_LABELS: Record<string, string> = {
  PROMOVER_ADMIN: "Promover a Admin",
  REBAIXAR_ADMIN: "Remover Admin",
  BLOQUEAR_USUARIO: "Bloquear Usuário",
  DESBLOQUEAR_USUARIO: "Desbloquear Usuário",
  EXCLUIR_USUARIO: "Excluir Usuário",
  CRIAR_PONTO: "Criar Ponto",
  EDITAR_PONTO: "Editar Ponto",
  EXCLUIR_PONTO: "Excluir Ponto",
  CRIAR_CATEGORIA: "Criar Categoria",
  EDITAR_CATEGORIA: "Editar Categoria",
  EXCLUIR_CATEGORIA: "Excluir Categoria",
  EXCLUIR_AVALIACAO: "Excluir Avaliação",
};

export function verificarSessaoAdmin(token: string) {
  return apiRequest<{ admin: boolean; usuario: AdminVerificado }>(
    "/admin/verificar",
    { token, cache: "no-store" },
  );
}

export function buscarResumoAdmin(token: string) {
  return apiRequest<ResumoAdminCompleto>("/admin/resumo", {
    token,
    cache: "no-store",
  });
}

export function listarCategoriasAdmin(token: string) {
  return apiRequest<Categoria[]>("/admin/categorias", {
    token,
    cache: "no-store",
  });
}

export function criarCategoriaAdmin(token: string, nome: string) {
  return apiRequest<{ mensagem: string; id: number; nome: string }>(
    "/admin/categorias",
    { method: "POST", token, body: { nome } },
  );
}

export function editarCategoriaAdmin(token: string, id: number, nome: string) {
  return apiRequest<{ mensagem: string }>(`/admin/categorias/${id}`, {
    method: "PUT",
    token,
    body: { nome },
  });
}

export function excluirCategoriaAdmin(token: string, id: number) {
  return apiRequest<{ mensagem: string }>(`/admin/categorias/${id}`, {
    method: "DELETE",
    token,
  });
}

export function criarPontoAdmin(token: string, formData: FormData) {
  return apiRequest<{ mensagem: string; id: number }>("/admin/pontos", {
    method: "POST",
    token,
    body: formData,
  });
}

export function editarPontoAdmin(
  token: string,
  id: number,
  formData: FormData,
) {
  return apiRequest<{ mensagem: string }>(`/admin/pontos/${id}`, {
    method: "PUT",
    token,
    body: formData,
  });
}

export function excluirPontoAdmin(token: string, id: number) {
  return apiRequest<{ mensagem: string }>(`/admin/pontos/${id}`, {
    method: "DELETE",
    token,
  });
}

export function listarUsuariosAdmin(
  token: string,
  filtros: {
    busca?: string;
    cargo?: string;
    status?: string;
    ordenar?: string;
    direcao?: "asc" | "desc";
    pagina?: number;
    limite?: number;
  },
) {
  const qs = new URLSearchParams();
  if (filtros.busca) qs.set("busca", filtros.busca);
  if (filtros.cargo && filtros.cargo !== "todos") qs.set("cargo", filtros.cargo);
  if (filtros.status && filtros.status !== "todos")
    qs.set("status", filtros.status);
  if (filtros.ordenar) qs.set("ordenar", filtros.ordenar);
  if (filtros.direcao) qs.set("direcao", filtros.direcao);
  qs.set("pagina", String(filtros.pagina || 1));
  qs.set("limite", String(filtros.limite || 10));

  return apiRequest<RespostaPaginada<UsuarioAdminDetalhado>>(
    `/admin/usuarios?${qs.toString()}`,
    { token, cache: "no-store" },
  );
}

export function alterarCargoAdmin(
  token: string,
  idAlvo: number,
  body: { eh_admin: boolean; senhaAdmin?: string; emailConfirmacao?: string },
) {
  return apiRequest<{ mensagem: string }>(`/admin/usuarios/${idAlvo}/admin`, {
    method: "PATCH",
    token,
    body,
  });
}

export function alterarBloqueioUsuario(
  token: string,
  idAlvo: number,
  body: { bloqueado: boolean; motivo?: string },
) {
  return apiRequest<{ mensagem: string }>(
    `/admin/usuarios/${idAlvo}/bloqueio`,
    { method: "PATCH", token, body },
  );
}

export function excluirUsuarioAdmin(
  token: string,
  idAlvo: number,
  body: { confirmacao: string; senhaAdmin?: string; emailConfirmacao?: string },
) {
  return apiRequest<{ mensagem: string }>(`/admin/usuarios/${idAlvo}`, {
    method: "DELETE",
    token,
    body,
  });
}

export function listarAvaliacoesAdmin(
  token: string,
  filtros: {
    busca?: string;
    nota?: string;
    id_categoria?: string;
    ordenar?: string;
    direcao?: "asc" | "desc";
    pagina?: number;
    limite?: number;
  },
) {
  const qs = new URLSearchParams();
  if (filtros.busca) qs.set("busca", filtros.busca);
  if (filtros.nota) qs.set("nota", filtros.nota);
  if (filtros.id_categoria) qs.set("id_categoria", filtros.id_categoria);
  if (filtros.ordenar) qs.set("ordenar", filtros.ordenar);
  if (filtros.direcao) qs.set("direcao", filtros.direcao);
  qs.set("pagina", String(filtros.pagina || 1));
  qs.set("limite", String(filtros.limite || 10));

  return apiRequest<RespostaPaginada<AvaliacaoAdmin>>(
    `/admin/avaliacoes?${qs.toString()}`,
    { token, cache: "no-store" },
  );
}

export function excluirAvaliacaoAdmin(token: string, id: number) {
  return apiRequest<{ mensagem: string }>(`/admin/avaliacoes/${id}`, {
    method: "DELETE",
    token,
  });
}

export function listarAuditoriaAdmin(
  token: string,
  filtros: {
    busca?: string;
    acao?: string;
    alvo_tipo?: string;
    pagina?: number;
    limite?: number;
  },
) {
  const qs = new URLSearchParams();
  if (filtros.busca) qs.set("busca", filtros.busca);
  if (filtros.acao) qs.set("acao", filtros.acao);
  if (filtros.alvo_tipo) qs.set("alvo_tipo", filtros.alvo_tipo);
  qs.set("pagina", String(filtros.pagina || 1));
  qs.set("limite", String(filtros.limite || 12));

  return apiRequest<RespostaPaginada<LogAuditoria>>(
    `/admin/auditoria?${qs.toString()}`,
    { token, cache: "no-store" },
  );
}
