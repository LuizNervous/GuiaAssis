import {
  calcularDistanciaMetros,
  chaveCategoria,
  normalizarTexto,
} from "@/lib/mapaUtils";
import type { PayloadSugestaoPonto, Ponto } from "@/types";

export const EMAIL_COLABORACAO = "guia.assis.pr@gmail.com";

export const BAIRROS_ASSIS_SUGERIDOS = [
  "Centro",
  "Centro Cívico",
  "Jardim Progresso",
  "Jardim América",
  "Jardim Panorama",
  "Jardim Araçá",
  "Jardim Europa",
  "Jardim Mônaco",
  "Jardim Jussara",
  "Jardim Carolina",
  "Jardim Sheila",
  "Jardim Paraná",
  "Jardim Imperial",
  "Vila Operária",
  "Parque Industrial",
  "Bragantina",
  "Encantado d'Oeste",
  "Nice",
  "Silviolândia",
  "Terra Nova do Piquiri",
  "Engenheiro Azaury",
] as const;

export const SUBCATEGORIAS_POR_CATEGORIA: Record<string, readonly string[]> = {
  igrejas: [
    "Católica",
    "Evangélica",
    "CCB",
    "Adventista",
    "Batista",
    "Presbiteriana",
    "Espírita",
  ],
  gastronomia: [
    "Restaurante",
    "Pizzaria",
    "Padaria",
    "Hamburgueria",
    "Lanchonete",
    "Churrascaria",
    "Cafeteria",
    "Sorveteria",
    "Açaí",
    "Oriental / Sushi",
  ],
  educacao: [
    "Colégio Estadual",
    "Escola Municipal",
    "Escola Particular",
    "CMEI / Infantil",
    "Ensino Superior",
    "Ensino Técnico",
    "Idiomas / Cursos",
  ],
  farmacia: ["Drogaria", "Farmácia 24h", "Manipulação"],
  "posto de saude": ["UBS / USF", "Clínica", "Laboratório", "Odontologia"],
  hospital: ["Hospital Geral", "Pronto Atendimento", "Maternidade"],
  "orgaos publicos": ["Municipal", "Estadual", "Federal", "Judiciário"],
  supermercados: ["Supermercado", "Hipermercado", "Mercado de Bairro", "Açougue"],
  "bancos e cooperativas": [
    "Banco",
    "Cooperativa de Crédito",
    "Cooperativa Agroindustrial",
    "Lotérica",
  ],
  hospedagem: ["Hotel", "Pousada", "Chácara / Recanto"],
  "esporte e lazer": ["Praça", "Parque", "Ginásio / Quadra", "Academia", "Clube"],
  comercio: ["Vestuário", "Materiais de Construção", "Auto Peças", "Papelaria", "Pet Shop"],
};

export function sugerirSubcategoriasParaCategoria(
  nomeCategoria?: string | null,
): readonly string[] {
  const chave = chaveCategoria(nomeCategoria);
  return SUBCATEGORIAS_POR_CATEGORIA[chave] ?? [];
}

export function textoOpcionalLimpo(valor?: string | null): string | null {
  if (typeof valor !== "string") return null;
  const limpo = valor.trim();
  return limpo.length > 0 ? limpo : null;
}

/**
 * Converte telefone livre em link `tel:` seguro.
 * Aceita números curtos de emergência (190, 192), 0800 e fixo/celular BR.
 */
export function normalizarTelefoneHref(telefone?: string | null): string | null {
  const limpo = textoOpcionalLimpo(telefone);
  if (!limpo) return null;

  const digitos = limpo.replace(/\D/g, "");
  if (digitos.length < 3 || digitos.length > 15) return null;

  if (digitos.length <= 5 || digitos.startsWith("0800") || digitos.startsWith("0300")) {
    return `tel:${digitos}`;
  }
  if (digitos.startsWith("55") && (digitos.length === 12 || digitos.length === 13)) {
    return `tel:+${digitos}`;
  }
  if (digitos.length === 10 || digitos.length === 11) {
    return `tel:+55${digitos}`;
  }
  return `tel:+${digitos}`;
}

/**
 * Converte número ou URL de WhatsApp em link `https://wa.me/...` seguro.
 */
export function normalizarWhatsappHref(
  whatsapp?: string | null,
  nomeLocal?: string | null,
): string | null {
  const limpo = textoOpcionalLimpo(whatsapp);
  if (!limpo) return null;

  const digitos = limpo.replace(/\D/g, "");
  if (digitos.length < 10 || digitos.length > 15) return null;

  const numeroComDdi =
    digitos.startsWith("55") && digitos.length >= 12
      ? digitos
      : digitos.length === 10 || digitos.length === 11
        ? `55${digitos}`
        : digitos;

  const mensagem = nomeLocal?.trim()
    ? `Olá! Encontrei ${nomeLocal.trim()} no Guia Assis.`
    : "Olá! Encontrei seu contato no Guia Assis.";

  return `https://wa.me/${numeroComDdi}?text=${encodeURIComponent(mensagem)}`;
}

export interface SiteOuInstagramInfo {
  href: string;
  rotulo: string;
  exibicao: string;
  ehInstagram: boolean;
}

/**
 * Normaliza site externo ou perfil do Instagram (`@perfil`, `instagram.com/...`, `https://...`).
 * Bloqueia esquemas inseguros (ex.: `javascript:`, `data:`).
 */
export function normalizarSiteOuInstagram(
  valor?: string | null,
): SiteOuInstagramInfo | null {
  const limpo = textoOpcionalLimpo(valor);
  if (!limpo) return null;

  // Bloqueia explicitamente esquemas perigosos
  if (/^(javascript|data|vbscript|file):/i.test(limpo)) {
    return null;
  }

  // Perfil informado como @usuario
  if (limpo.startsWith("@")) {
    const handle = limpo.slice(1).replace(/[^a-zA-Z0-9._]/g, "");
    if (!handle) return null;
    return {
      href: `https://www.instagram.com/${handle}/`,
      rotulo: "Instagram",
      exibicao: `@${handle}`,
      ehInstagram: true,
    };
  }

  const comProtocolo = /^https?:\/\//i.test(limpo) ? limpo : `https://${limpo}`;

  let urlObj: URL;
  try {
    urlObj = new URL(comProtocolo);
  } catch {
    return null;
  }

  if (urlObj.protocol !== "http:" && urlObj.protocol !== "https:") {
    return null;
  }

  const host = urlObj.hostname.toLowerCase();
  if (!host.includes(".")) return null;

  const ehInstagram =
    host === "instagram.com" ||
    host === "www.instagram.com" ||
    host === "instagr.am";

  if (ehInstagram) {
    const segmento = urlObj.pathname.split("/").filter(Boolean)[0];
    const exibicao =
      segmento && !["p", "reel", "stories", "explore"].includes(segmento.toLowerCase())
        ? `@${segmento}`
        : "Instagram";
    return {
      href: urlObj.toString(),
      rotulo: "Instagram",
      exibicao,
      ehInstagram: true,
    };
  }

  const dominioLimpo = host.replace(/^www\./, "");
  return {
    href: urlObj.toString(),
    rotulo: "Site oficial",
    exibicao: dominioLimpo,
    ehInstagram: false,
  };
}

/**
 * Quebra uma string de horários (ex.: "Seg a Sex: 08:00–18:00 | Sáb: 08:00–12:00")
 * em faixas limpas para leitura acessível.
 */
export function extrairFaixasHorario(horario?: string | null): string[] {
  const limpo = textoOpcionalLimpo(horario);
  if (!limpo) return [];
  return limpo
    .split(/\s*[|;\n]\s*/)
    .map((parte) => parte.trim())
    .filter(Boolean);
}

export interface PontoRelacionado {
  ponto: Ponto;
  distanciaMetros: number | null;
  mesmaCategoria: boolean;
  mesmoBairro: boolean;
}

/**
 * Seleciona locais relacionados priorizando mesma categoria + proximidade geográfica
 * (com bônus para mesma subcategoria e mesmo bairro).
 */
export function selecionarLocaisRelacionados(
  pontoAtual: Ponto,
  todosPontos: Ponto[],
  limite = 4,
): PontoRelacionado[] {
  const latAtual = Number(pontoAtual.latitude);
  const lngAtual = Number(pontoAtual.longitude);
  const temCoordAtual =
    Number.isFinite(latAtual) &&
    Number.isFinite(lngAtual) &&
    (latAtual !== 0 || lngAtual !== 0);

  const catAtual = chaveCategoria(pontoAtual.categoria_nome);
  const subAtual = normalizarTexto(pontoAtual.subcategoria);
  const bairroAtual = normalizarTexto(pontoAtual.bairro);

  const candidatos = todosPontos
    .filter((p) => Number(p.id) !== Number(pontoAtual.id))
    .map((p) => {
      const lat = Number(p.latitude);
      const lng = Number(p.longitude);
      const temCoord =
        temCoordAtual &&
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        (lat !== 0 || lng !== 0);

      const distanciaMetros = temCoord
        ? calcularDistanciaMetros(latAtual, lngAtual, lat, lng)
        : null;

      const mesmaCategoria =
        chaveCategoria(p.categoria_nome) === catAtual && catAtual.length > 0;
      const mesmaSubcategoria =
        Boolean(subAtual) && normalizarTexto(p.subcategoria) === subAtual;
      const mesmoBairro =
        Boolean(bairroAtual) && normalizarTexto(p.bairro) === bairroAtual;

      // Pontuação menor = mais relevante
      let score = distanciaMetros ?? 10000;
      if (!mesmaCategoria) score += 25000;
      if (mesmaSubcategoria) score -= 900;
      if (mesmoBairro) score -= 450;
      score -= (Number(p.media_nota) || 0) * 60;

      return {
        ponto: p,
        distanciaMetros,
        mesmaCategoria,
        mesmoBairro,
        score,
      };
    });

  candidatos.sort((a, b) => a.score - b.score);

  return candidatos.slice(0, limite).map(({ score: _score, ...item }) => {
    void _score;
    return item;
  });
}

export function montarTextoSugestao(payload: PayloadSugestaoPonto): {
  assunto: string;
  corpo: string;
  mailtoHref: string;
} {
  const ehCorrecao = payload.tipo === "correcao";
  const assunto = ehCorrecao
    ? `[Guia Assis] Sugestão de correção — ${payload.nome}${payload.id_ponto ? ` (#${payload.id_ponto})` : ""}`
    : `[Guia Assis] Sugestão de novo local — ${payload.nome}`;

  const linhas: string[] = [
    ehCorrecao
      ? "Tipo: Sugestão de correção de local existente"
      : "Tipo: Sugestão de novo local",
    ...(payload.id_ponto ? [`ID do local: #${payload.id_ponto}`] : []),
    `Nome do local: ${payload.nome}`,
    ...(payload.categoria_sugerida
      ? [`Categoria: ${payload.categoria_sugerida}`]
      : []),
    ...(payload.subcategoria ? [`Subcategoria: ${payload.subcategoria}`] : []),
    ...(payload.bairro ? [`Bairro: ${payload.bairro}`] : []),
    ...(payload.endereco ? [`Endereço: ${payload.endereco}`] : []),
    ...(payload.telefone ? [`Telefone: ${payload.telefone}`] : []),
    ...(payload.whatsapp ? [`WhatsApp: ${payload.whatsapp}`] : []),
    ...(payload.horario_funcionamento
      ? [`Horário de funcionamento: ${payload.horario_funcionamento}`]
      : []),
    ...(payload.site_ou_instagram
      ? [`Site / Instagram: ${payload.site_ou_instagram}`]
      : []),
    ...(payload.descricao ? [`Descrição: ${payload.descricao}`] : []),
    ...(payload.mensagem ? ["", "Detalhes / Correção informada:", payload.mensagem] : []),
    ...(payload.nome_contato || payload.email_contato
      ? [
          "",
          `Enviado por: ${[payload.nome_contato, payload.email_contato].filter(Boolean).join(" · ")}`,
        ]
      : []),
  ];

  const corpo = linhas.join("\n");
  const mailtoHref = `mailto:${EMAIL_COLABORACAO}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;

  return { assunto, corpo, mailtoHref };
}
