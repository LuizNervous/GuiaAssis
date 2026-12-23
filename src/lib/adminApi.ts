import { apiRequest } from "@/lib/api";
import type {
  Categoria,
  StatusSugestaoPonto,
  SugestaoPonto,
  TipoSugestaoPonto,
} from "@/types";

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
  total_sugestoes_pendentes?: number;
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
  alvo_tipo: "usuario" | "ponto" | "categoria" | "avaliacao" | "sugestao";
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
  APROVAR_SUGESTAO: "Aprovar Sugestão",
  REJEITAR_SUGESTAO: "Rejeitar Sugestão",
  EXCLUIR_SUGESTAO: "Excluir Sugestão",
};

export function verificarSessaoAdmin() {
  return apiRequest<{ admin: boolean; usuario: AdminVerificado }>(
    "/admin/verificar",
    { cache: "no-store" },
  );
}

export function buscarResumoAdmin() {
  return apiRequest<ResumoAdminCompleto>("/admin/resumo", {
    cache: "no-store",
  });
}

export function listarCategoriasAdmin() {
  return apiRequest<Categoria[]>("/admin/categorias", {
    cache: "no-store",
  });
}

export function criarCategoriaAdmin(nome: string) {
  return apiRequest<{ mensagem: string; id: number; nome: string }>(
    "/admin/categorias",
    { method: "POST", body: { nome } },
  );
}

export function editarCategoriaAdmin(id: number, nome: string) {
  return apiRequest<{ mensagem: string }>(`/admin/categorias/${id}`, {
    method: "PUT",
    body: { nome },
  });
}

export function excluirCategoriaAdmin(id: number) {
  return apiRequest<{ mensagem: string }>(`/admin/categorias/${id}`, {
    method: "DELETE",
  });
}

export function criarPontoAdmin(formData: FormData) {
  return apiRequest<{ mensagem: string; id: number }>("/admin/pontos", {
    method: "POST",
    body: formData,
  });
}

export function editarPontoAdmin(id: number, formData: FormData) {
  return apiRequest<{ mensagem: string }>(`/admin/pontos/${id}`, {
    method: "PUT",
    body: formData,
  });
}

export function excluirPontoAdmin(id: number) {
  return apiRequest<{ mensagem: string }>(`/admin/pontos/${id}`, {
    method: "DELETE",
  });
}

export function listarUsuariosAdmin(filtros: {
  busca?: string;
  cargo?: string;
  status?: string;
  ordenar?: string;
  direcao?: "asc" | "desc";
  pagina?: number;
  limite?: number;
}) {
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
    { cache: "no-store" },
  );
}

export function alterarCargoAdmin(
  idAlvo: number,
  body: { eh_admin: boolean; senhaAdmin?: string; emailConfirmacao?: string },
) {
  return apiRequest<{ mensagem: string }>(`/admin/usuarios/${idAlvo}/admin`, {
    method: "PATCH",
    body,
  });
}

export function alterarBloqueioUsuario(
  idAlvo: number,
  body: { bloqueado: boolean; motivo?: string },
) {
  return apiRequest<{ mensagem: string }>(
    `/admin/usuarios/${idAlvo}/bloqueio`,
    { method: "PATCH", body },
  );
}

export function excluirUsuarioAdmin(
  idAlvo: number,
  body: { confirmacao: string; senhaAdmin?: string; emailConfirmacao?: string },
) {
  return apiRequest<{ mensagem: string }>(`/admin/usuarios/${idAlvo}`, {
    method: "DELETE",
    body,
  });
}

export function listarAvaliacoesAdmin(filtros: {
  busca?: string;
  nota?: string;
  id_categoria?: string;
  ordenar?: string;
  direcao?: "asc" | "desc";
  pagina?: number;
  limite?: number;
}) {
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
    { cache: "no-store" },
  );
}

export function excluirAvaliacaoAdmin(id: number) {
  return apiRequest<{ mensagem: string }>(`/admin/avaliacoes/${id}`, {
    method: "DELETE",
  });
}

export function listarAuditoriaAdmin(filtros: {
  busca?: string;
  acao?: string;
  alvo_tipo?: string;
  pagina?: number;
  limite?: number;
}) {
  const qs = new URLSearchParams();
  if (filtros.busca) qs.set("busca", filtros.busca);
  if (filtros.acao) qs.set("acao", filtros.acao);
  if (filtros.alvo_tipo) qs.set("alvo_tipo", filtros.alvo_tipo);
  qs.set("pagina", String(filtros.pagina || 1));
  qs.set("limite", String(filtros.limite || 12));

  return apiRequest<RespostaPaginada<LogAuditoria>>(
    `/admin/auditoria?${qs.toString()}`,
    { cache: "no-store" },
  );
}

export function listarSugestoesAdmin(filtros: {
  busca?: string;
  status?: StatusSugestaoPonto | "todas";
  tipo?: TipoSugestaoPonto | "todos";
  pagina?: number;
  limite?: number;
}) {
  const qs = new URLSearchParams();
  if (filtros.busca) qs.set("busca", filtros.busca);
  if (filtros.status && filtros.status !== "todas") {
    qs.set("status", filtros.status);
  }
  if (filtros.tipo && filtros.tipo !== "todos") {
    qs.set("tipo", filtros.tipo);
  }
  qs.set("pagina", String(filtros.pagina || 1));
  qs.set("limite", String(filtros.limite || 10));

  return apiRequest<RespostaPaginada<SugestaoPonto>>(
    `/admin/sugestoes?${qs.toString()}`,
    { cache: "no-store" },
  );
}

export function atualizarStatusSugestaoAdmin(
  id: number,
  body: { status: StatusSugestaoPonto; observacao_admin?: string | null },
) {
  return apiRequest<{ mensagem: string }>(`/admin/sugestoes/${id}`, {
    method: "PATCH",
    body,
  });
}

export function excluirSugestaoAdmin(id: number) {
  return apiRequest<{ mensagem: string }>(`/admin/sugestoes/${id}`, {
    method: "DELETE",
  });
}
