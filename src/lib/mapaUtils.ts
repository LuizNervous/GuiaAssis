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
};

export const ORDEM_CATEGORIAS = [
  "mobilidade",
  "turismo",
  "gastronomia",
  "posto",
  "farmacia",
  "posto de saude",
  "hospital",
];

const ALIAS_URL: Record<string, string> = {
  postos: "posto",
  "postos de combustivel": "posto",
  farmacias: "farmacia",
  hospitais: "hospital",
  "postos de saude": "posto de saude",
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

  return `
    <div style="overflow:hidden;border-radius:12px;font-family:inherit;">
      <div style="position:relative;width:100%;height:124px;background:#e2e8f0;overflow:hidden;">
        <img src="${imgSrc}" alt="${escaparHtml(ponto.nome)}" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="this.onerror=null;this.src='/imagens/placeholder.png'">
      </div>
      <div style="padding:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
          <span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;color:${meta.cor};background:${meta.bg};">${escaparHtml(meta.rotulo)}</span>
          <span style="font-size:12px;font-weight:700;"><span style="color:#f59e0b;">★</span> ${nota} <span style="opacity:0.65;font-weight:500;">(${totalAv})</span></span>
        </div>
        <h3 style="margin:0 0 4px;font-size:15px;font-weight:700;line-height:1.25;">${escaparHtml(ponto.nome)}</h3>
        <p style="margin:0 0 6px;font-size:12px;opacity:0.78;">${escaparHtml(ponto.endereco || "Assis Chateaubriand, PR")}</p>
        <p style="margin:0 0 10px;font-size:12px;line-height:1.4;opacity:0.85;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${escaparHtml(ponto.descricao || "Conheça este local no Guia Assis.")}</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <a href="${googleGPS}" target="_blank" rel="noopener noreferrer" style="flex:1;text-align:center;border:1px solid currentColor;opacity:0.85;padding:6px 8px;border-radius:8px;font-size:11px;font-weight:600;text-decoration:none;color:inherit;">Rotas (Maps)</a>
          <button type="button" data-ir-lista-id="${Number(ponto.id)}" style="flex:1;cursor:pointer;border:1px solid currentColor;background:transparent;opacity:0.85;padding:6px 8px;border-radius:8px;font-size:11px;font-weight:600;color:inherit;">Ver na lista ↓</button>
          <a href="/servicos/${Number(ponto.id)}" style="width:100%;text-align:center;background:#2563eb;color:#ffffff;padding:7px 10px;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;">Ver e avaliar</a>
        </div>
      </div>
    </div>`;
}
