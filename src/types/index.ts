export interface Ponto {
  id: number;
  nome: string;
  endereco: string;
  descricao: string | null;
  imagem: string | null;
  id_categoria: number;
  categoria_nome: string;
  latitude: number | string;
  longitude: number | string;
  media_nota: number | string;
  total_avaliacoes: number;
  tags?: string | null;
  telefone?: string | null;
  whatsapp?: string | null;
  horario_funcionamento?: string | null;
  site_ou_instagram?: string | null;
  bairro?: string | null;
  subcategoria?: string | null;
}

export type TipoSugestaoPonto = "novo_local" | "correcao";

export type StatusSugestaoPonto = "pendente" | "aprovada" | "rejeitada";

export interface SugestaoPonto {
  id: number;
  tipo: TipoSugestaoPonto;
  status: StatusSugestaoPonto;
  id_ponto: number | null;
  ponto_nome_atual?: string | null;
  nome: string;
  categoria_sugerida: string | null;
  subcategoria: string | null;
  bairro: string | null;
  endereco: string | null;
  descricao: string | null;
  telefone: string | null;
  whatsapp: string | null;
  horario_funcionamento: string | null;
  site_ou_instagram: string | null;
  mensagem: string | null;
  nome_contato: string | null;
  email_contato: string | null;
  observacao_admin?: string | null;
  criado_em: string;
  atualizado_em?: string | null;
}

export interface PayloadSugestaoPonto {
  tipo: TipoSugestaoPonto;
  id_ponto?: number | null;
  nome: string;
  categoria_sugerida?: string | null;
  subcategoria?: string | null;
  bairro?: string | null;
  endereco?: string | null;
  descricao?: string | null;
  telefone?: string | null;
  whatsapp?: string | null;
  horario_funcionamento?: string | null;
  site_ou_instagram?: string | null;
  mensagem?: string | null;
  nome_contato?: string | null;
  email_contato?: string | null;
}

export interface AvaliacaoPonto {
  id: number;
  nota: number;
  tags: string | null;
  usuario_nome: string;
  usuario_foto: string | null;
}

export interface AvaliacaoUsuario {
  id: number;
  id_ponto: number;
  nota: number;
  tags: string | null;
  ponto_nome: string;
  ponto_endereco: string;
  ponto_imagem: string | null;
  categoria_nome: string;
}

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  foto_url: string | null;
  eh_admin: number | boolean;
  tem_senha?: boolean;
  tem_google?: boolean;
}

export interface Categoria {
  id: number;
  nome: string;
  total_pontos?: number;
}

export interface ResumoAdmin {
  total_pontos: number;
  total_categorias: number;
  total_usuarios: number;
  total_avaliacoes: number;
  [chave: string]: number | string | undefined;
}

export interface UsuarioAdmin {
  id: number;
  nome: string;
  email: string;
  foto_url: string | null;
  eh_admin: number | boolean;
  bloqueado: number | boolean;
  criado_em?: string;
  total_avaliacoes?: number;
}

export interface RegistroAuditoria {
  id: number;
  admin_id: number;
  admin_nome: string;
  acao: string;
  alvo_tipo: "usuario" | "ponto" | "categoria" | "avaliacao" | "sugestao";
  alvo_id: number | null;
  detalhes: string | null;
  criado_em: string;
}

export interface RespostaAuth {
  mensagem?: string;
  usuario: Usuario;
}

export type TemaAcessibilidade =
  | "padrao"
  | "escuro"
  | "contraste"
  | "tricromacia"
  | "dicromacia"
  | "monocromacia";

export const TAGS_AVALIACAO = [
  "Atendimento Ruim",
  "Lugar confortável",
  "Preço elevado",
  "Custo benefício",
  "Bom atendimento",
] as const;

export type TagAvaliacao = (typeof TAGS_AVALIACAO)[number];
