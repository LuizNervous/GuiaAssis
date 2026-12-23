import { urlImagemPonto } from "@/lib/imagens";
import type { Ponto } from "@/types";

export const CENTRO_ASSIS: [number, number] = [-24.4183, -53.521];
export const ZOOM_PADRAO = 14;
export const LIMITE_LOTE = 20;
export const RAIO_MAX_CIDADE_METROS = 25000;

export type OrdenacaoMapa = "relevancia" | "nota" | "nome" | "distancia";

export interface MetaCategoria {
  rotulo: string;
  cor: string;
  bg: string;
  svg: string;
}

export interface PosicaoUsuario {
  lat: number;
  lng: number;
  precisao: number | null;
}

export const ICONES_SVG: Record<string, string> = {
  todos:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
  favoritos:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>',
  mobilidade:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/></svg>',
  turismo:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>',
  gastronomia:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  posto:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="22" x2="15" y2="22"/><line x1="4" y1="9" x2="14" y2="9"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2 2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"/></svg>',
  farmacia:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>',
  "posto de saude":
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6v4"/><path d="M14 14h-4"/><path d="M14 18h-4"/><path d="M14 8h-4"/><path d="M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2"/><path d="M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18"/></svg>',
  hospital:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z"/></svg>',
  "orgaos publicos":
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>',
  supermercados:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>',
  educacao:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6"/><path d="M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5"/></svg>',
  "bancos e cooperativas":
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/></svg>',
  hospedagem:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>',
  igrejas:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v5"/><path d="M10 4h4"/><path d="M18 22V11l-6-4-6 4v11"/><path d="M2 22h20"/><path d="M10 22v-5a2 2 0 0 1 4 0v5"/></svg>',
  "esporte e lazer":
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/></svg>',
  "cultura e eventos":
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>',
  comercio:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
  padrao:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
};

export const CONFIG_CATEGORIAS: Record<string, MetaCategoria> = {
  mobilidade: {
    rotulo: "Mobilidade",
    cor: "#2563eb",
    bg: "rgba(37, 99, 235, 0.12)",
    svg: ICONES_SVG.mobilidade,
  },
  turismo: {
    rotulo: "Turismo",
    cor: "#0891b2",
    bg: "rgba(8, 145, 178, 0.12)",
    svg: ICONES_SVG.turismo,
  },
  gastronomia: {
    rotulo: "Gastronomia",
    cor: "#d97706",
    bg: "rgba(217, 119, 6, 0.12)",
    svg: ICONES_SVG.gastronomia,
  },
  posto: {
    rotulo: "Postos",
    cor: "#059669",
    bg: "rgba(5, 150, 105, 0.12)",
    svg: ICONES_SVG.posto,
  },
  farmacia: {
    rotulo: "Farmácias",
    cor: "#7c3aed",
    bg: "rgba(124, 58, 237, 0.12)",
    svg: ICONES_SVG.farmacia,
  },
  "posto de saude": {
    rotulo: "Postos de Saúde",
    cor: "#e11d48",
    bg: "rgba(225, 29, 72, 0.12)",
    svg: ICONES_SVG["posto de saude"],
  },
  hospital: {
    rotulo: "Hospitais",
    cor: "#dc2626",
    bg: "rgba(220, 38, 38, 0.12)",
    svg: ICONES_SVG.hospital,
  },
  "orgaos publicos": {
    rotulo: "Órgãos Públicos",
    cor: "#4f46e5",
    bg: "rgba(79, 70, 229, 0.12)",
    svg: ICONES_SVG["orgaos publicos"],
  },
  supermercados: {
    rotulo: "Supermercados",
    cor: "#4d7c0f",
    bg: "rgba(77, 124, 15, 0.12)",
    svg: ICONES_SVG.supermercados,
  },
  educacao: {
    rotulo: "Educação",
    cor: "#0369a1",
    bg: "rgba(3, 105, 161, 0.12)",
    svg: ICONES_SVG.educacao,
  },
  "bancos e cooperativas": {
    rotulo: "Bancos e Cooperativas",
    cor: "#0f766e",
    bg: "rgba(15, 118, 110, 0.12)",
    svg: ICONES_SVG["bancos e cooperativas"],
  },
  hospedagem: {
    rotulo: "Hospedagem",
    cor: "#c2410c",
    bg: "rgba(194, 65, 12, 0.12)",
    svg: ICONES_SVG.hospedagem,
  },
  igrejas: {
    rotulo: "Igrejas",
    cor: "#a21caf",
    bg: "rgba(162, 28, 175, 0.12)",
    svg: ICONES_SVG.igrejas,
  },
  "esporte e lazer": {
    rotulo: "Esporte e Lazer",
    cor: "#15803d",
    bg: "rgba(21, 128, 61, 0.12)",
    svg: ICONES_SVG["esporte e lazer"],
  },
  "cultura e eventos": {
    rotulo: "Cultura e Eventos",
    cor: "#be185d",
    bg: "rgba(190, 24, 93, 0.12)",
    svg: ICONES_SVG["cultura e eventos"],
  },
  comercio: {
    rotulo: "Comércio",
    cor: "#9333ea",
    bg: "rgba(147, 51, 234, 0.12)",
    svg: ICONES_SVG.comercio,
  },
};

export const ORDEM_CATEGORIAS = [
  "gastronomia",
  "mobilidade",
  "turismo",
  "farmacia",
  "posto",
  "orgaos publicos",
  "supermercados",
  "posto de saude",
  "educacao",
  "bancos e cooperativas",
  "hospedagem",
  "hospital",
  "igrejas",
  "esporte e lazer",
  "cultura e eventos",
  "comercio",
];

const ALIAS_URL: Record<string, string> = {
  postos: "posto",
  "postos de combustivel": "posto",
  farmacias: "farmacia",
  "farmacias e saude": "farmacia",
  hospitais: "hospital",
  "hospitais e ubss": "hospital",
  "postos de saude": "posto de saude",
  "restaurantes e gastronomia": "gastronomia",
  "orgao publico": "orgaos publicos",
  "orgaos publico": "orgaos publicos",
  "servicos publicos": "orgaos publicos",
  "servico publico": "orgaos publicos",
  prefeitura: "orgaos publicos",
  supermercado: "supermercados",
  mercado: "supermercados",
  mercados: "supermercados",
  escola: "educacao",
  escolas: "educacao",
  ensino: "educacao",
  faculdade: "educacao",
  universidade: "educacao",
  banco: "bancos e cooperativas",
  bancos: "bancos e cooperativas",
  cooperativa: "bancos e cooperativas",
  cooperativas: "bancos e cooperativas",
  "bancos & cooperativas": "bancos e cooperativas",
  hotel: "hospedagem",
  hoteis: "hospedagem",
  pousada: "hospedagem",
  pousadas: "hospedagem",
  igreja: "igrejas",
  templo: "igrejas",
  templos: "igrejas",
  paroquia: "igrejas",
  esporte: "esporte e lazer",
  esportes: "esporte e lazer",
  lazer: "esporte e lazer",
  "pracas e lazer": "esporte e lazer",
  parques: "esporte e lazer",
  cultura: "cultura e eventos",
  eventos: "cultura e eventos",
  teatro: "cultura e eventos",
  lojas: "comercio",
  loja: "comercio",
};

export function normalizarTexto(texto?: string | null): string {
  return String(texto ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function chaveCategoria(nome?: string | null): string {
  const norm = normalizarTexto(nome);
  return ALIAS_URL[norm] || norm;
}

export function obterMetaCategoria(nome?: string | null): MetaCategoria {
  const chave = chaveCategoria(nome);
  if (CONFIG_CATEGORIAS[chave]) return CONFIG_CATEGORIAS[chave];
  return {
    rotulo: nome ? String(nome).trim() : "Geral",
    cor: "#4f46e5",
    bg: "rgba(79, 70, 229, 0.12)",
    svg: ICONES_SVG.padrao,
  };
}

export function calcularDistanciaMetros(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371000;
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatarDistancia(metros: number): string {
  if (!Number.isFinite(metros)) return "";
  if (metros < 1000) return `${Math.round(metros)} m`;
  return `${(metros / 1000).toFixed(1).replace(".", ",")} km`;
}

export function escaparHtml(texto?: string | null): string {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function criarHtmlPopup(ponto: Ponto): string {
  const meta = obterMetaCategoria(ponto.categoria_nome);
  const nota = Number(ponto.media_nota || 0).toFixed(1);
  const totalAv = Number(ponto.total_avaliacoes || 0);
  const googleGPS = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(String(ponto.latitude))},${encodeURIComponent(String(ponto.longitude))}`;
  const imgSrc = escaparHtml(urlImagemPonto(ponto.imagem));
  const subcategoria = ponto.subcategoria?.trim() || "";
  const bairro = ponto.bairro?.trim() || "";
  const enderecoExibicao = ponto.endereco || "Assis Chateaubriand, PR";
  const linhaEndereco =
    bairro && !enderecoExibicao.toLowerCase().includes(bairro.toLowerCase())
      ? `${enderecoExibicao} · ${bairro}`
      : enderecoExibicao;

  const telDigitos = (ponto.telefone || "").replace(/\D/g, "");
  const telHref =
    telDigitos.length >= 3 && telDigitos.length <= 15
      ? telDigitos.length === 10 || telDigitos.length === 11
        ? `tel:+55${telDigitos}`
        : telDigitos.length <= 5 || telDigitos.startsWith("0800") || telDigitos.startsWith("0300")
          ? `tel:${telDigitos}`
          : `tel:+${telDigitos}`
      : null;

  const zapDigitos = (ponto.whatsapp || "").replace(/\D/g, "");
  const zapHref =
    zapDigitos.length >= 10 && zapDigitos.length <= 15
      ? `https://wa.me/${zapDigitos.startsWith("55") && zapDigitos.length >= 12 ? zapDigitos : `55${zapDigitos}`}`
      : null;

  const badgeSub = subcategoria
    ? `<span style="display:inline-flex;align-items:center;padding:2px 7px;border-radius:999px;font-size:10px;font-weight:600;border:1px solid var(--border);opacity:0.9;">${escaparHtml(subcategoria)}</span>`
    : "";

  const botoesContato =
    telHref || zapHref
      ? `<div style="display:flex;gap:6px;margin-bottom:6px;">
          ${telHref ? `<a href="${escaparHtml(telHref)}" style="flex:1;text-align:center;border:1px solid var(--accent);color:var(--accent);padding:5px 8px;border-radius:8px;font-size:11px;font-weight:700;text-decoration:none;">Ligar</a>` : ""}
          ${zapHref ? `<a href="${escaparHtml(zapHref)}" target="_blank" rel="noopener noreferrer" style="flex:1;text-align:center;border:1px solid var(--success);color:var(--success);background:var(--success-soft);padding:5px 8px;border-radius:8px;font-size:11px;font-weight:700;text-decoration:none;">WhatsApp</a>` : ""}
        </div>`
      : "";

  return `
    <div style="overflow:hidden;border-radius:12px;font-family:inherit;">
      <div style="position:relative;width:100%;height:124px;background:#e2e8f0;overflow:hidden;">
        <img src="${imgSrc}" alt="${escaparHtml(ponto.nome)}" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="this.onerror=null;this.src='/imagens/placeholder.png'">
      </div>
      <div style="padding:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:4px;">
            <span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;color:${meta.cor};background:${meta.bg};"><span style="display:inline-flex;width:12px;height:12px;align-items:center;justify-content:center;">${meta.svg}</span>${escaparHtml(meta.rotulo)}</span>
            ${badgeSub}
          </div>
          <span style="font-size:12px;font-weight:700;white-space:nowrap;"><span style="color:#f59e0b;">★</span> ${nota} <span style="opacity:0.65;font-weight:500;">(${totalAv})</span></span>
        </div>
        <h3 style="margin:0 0 4px;font-size:15px;font-weight:700;line-height:1.25;">${escaparHtml(ponto.nome)}</h3>
        <p style="margin:0 0 6px;font-size:12px;opacity:0.78;">${escaparHtml(linhaEndereco)}</p>
        <p style="margin:0 0 10px;font-size:12px;line-height:1.4;opacity:0.85;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${escaparHtml(ponto.descricao || "Conheça este local no Guia Assis.")}</p>
        ${botoesContato}
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <a href="${googleGPS}" target="_blank" rel="noopener noreferrer" style="flex:1;text-align:center;border:1px solid currentColor;opacity:0.85;padding:6px 8px;border-radius:8px;font-size:11px;font-weight:600;text-decoration:none;color:inherit;">Rotas (Maps)</a>
          <button type="button" data-ir-lista-id="${Number(ponto.id)}" style="flex:1;cursor:pointer;border:1px solid currentColor;background:transparent;opacity:0.85;padding:6px 8px;border-radius:8px;font-size:11px;font-weight:600;color:inherit;">Ver na lista ↓</button>
          <a href="/servicos/${Number(ponto.id)}" style="width:100%;text-align:center;background:#2563eb;color:#ffffff;padding:7px 10px;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;">Ver e avaliar</a>
        </div>
      </div>
    </div>`;
}
