"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MarkerClusterGroup } from "leaflet.markercluster";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { listarPontos } from "@/lib/api";
import { urlImagemPonto } from "@/lib/imagens";
import type { Ponto } from "@/types";

const CENTRO_ASSIS: [number, number] = [-24.4183, -53.521];
const ZOOM_PADRAO = 14;
const LIMITE_LOTE = 20;
const RAIO_MAX_CIDADE_METROS = 25000;

type OrdenacaoMapa = "relevancia" | "nota" | "nome" | "distancia";

interface MetaCategoria {
  rotulo: string;
  cor: string;
  bg: string;
  svg: string;
}

interface PosicaoUsuario {
  lat: number;
  lng: number;
  precisao: number | null;
}

const ICONES_SVG: Record<string, string> = {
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

const CONFIG_CATEGORIAS: Record<string, MetaCategoria> = {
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

const ORDEM_CATEGORIAS = [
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

function normalizarTexto(texto?: string | null): string {
  return String(texto ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function chaveCategoria(nome?: string | null): string {
  const norm = normalizarTexto(nome);
  return ALIAS_URL[norm] || norm;
}

function obterMetaCategoria(nome?: string | null): MetaCategoria {
  const chave = chaveCategoria(nome);
  if (CONFIG_CATEGORIAS[chave]) return CONFIG_CATEGORIAS[chave];
  return {
    rotulo: nome ? String(nome).trim() : "Geral",
    cor: "#4f46e5",
    bg: "rgba(79, 70, 229, 0.12)",
    svg: ICONES_SVG.padrao,
  };
}

function calcularDistanciaMetros(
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

function formatarDistancia(metros: number): string {
  if (!Number.isFinite(metros)) return "";
  if (metros < 1000) return `${Math.round(metros)} m`;
  return `${(metros / 1000).toFixed(1).replace(".", ",")} km`;
}

function escaparHtml(texto?: string | null): string {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function criarHtmlPopup(ponto: Ponto): string {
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

interface MapaInterativoProps {
  pontosIniciais: Ponto[];
}

interface PontoComDistancia extends Ponto {
  distanciaMetros: number | null;
}

export function MapaInterativo({ pontosIniciais }: MapaInterativoProps) {
  const searchParams = useSearchParams();
  const { usuario, favoritosIds, alternarFavorito } = useAuth();
  const { mostrarAlerta } = useToast();

  const [pontos, setPontos] = useState<Ponto[]>(pontosIniciais);
  const [carregando, setCarregando] = useState(pontosIniciais.length === 0);
  const [erroCarga, setErroCarga] = useState(false);

  const [busca, setBusca] = useState("");
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>(() => {
    const catParam = searchParams.get("categoria");
    return catParam ? chaveCategoria(catParam) : "todos";
  });
  const [ordenacao, setOrdenacao] = useState<OrdenacaoMapa>("relevancia");
  const [limiteExibicao, setLimiteExibicao] = useState(LIMITE_LOTE);
  const [mostrarNomes, setMostrarNomes] = useState(true);

  const [pontoSelecionadoId, setPontoSelecionadoId] = useState<number | null>(
    () => {
      const idUrl = Number(searchParams.get("ponto"));
      return Number.isInteger(idUrl) && idUrl > 0 ? idUrl : null;
    },
  );
  const [posicaoUsuario, setPosicaoUsuario] = useState<PosicaoUsuario | null>(
    null,
  );
  const [buscandoGeo, setBuscandoGeo] = useState(false);
  const [mapaPronto, setMapaPronto] = useState(false);

  const containerMapaRef = useRef<HTMLDivElement | null>(null);
  const palcoMapaRef = useRef<HTMLElement | null>(null);
  const listaRef = useRef<HTMLDivElement | null>(null);
  const campoBuscaRef = useRef<HTMLInputElement | null>(null);

  const mapaRef = useRef<L.Map | null>(null);
  const clusterRef = useRef<L.LayerGroup | null>(null);
  const usaClusterRef = useRef(false);
  const marcadorUsuarioRef = useRef<L.Marker | null>(null);
  const circuloPrecisaoRef = useRef<L.Circle | null>(null);
  const marcadoresPorIdRef = useRef<Map<number, L.Marker>>(new Map());
  const watchGeoIdRef = useRef<number | null>(null);
  const timerGeoRefinoRef = useRef<number | null>(null);
  const nomeParamAplicadoRef = useRef(false);

  const recarregarPontos = useCallback(async () => {
    setCarregando(true);
    setErroCarga(false);
    try {
      const lista = await listarPontos(0);
      setPontos(Array.isArray(lista) ? lista : []);
    } catch {
      setErroCarga(true);
      mostrarAlerta("Não foi possível carregar os pontos do mapa.", "erro");
    } finally {
      setCarregando(false);
    }
  }, [mostrarAlerta]);

  useEffect(() => {
    if (pontosIniciais.length === 0) {
      void recarregarPontos();
    }
  }, [pontosIniciais.length, recarregarPontos]);

  // Atalhos "/" (focar busca) e "Escape" (desfocar)
  useEffect(() => {
    const aoTeclar = (evento: KeyboardEvent) => {
      if (
        evento.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        evento.preventDefault();
        campoBuscaRef.current?.focus();
      } else if (
        evento.key === "Escape" &&
        document.activeElement === campoBuscaRef.current
      ) {
        campoBuscaRef.current?.blur();
      }
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, []);

  // Deck de categorias com contagens na ordem preferida
  const deckCategorias = useMemo(() => {
    const contagens = new Map<string, number>();
    const nomesOriginais = new Map<string, string>();

    for (const p of pontos) {
      const chave = chaveCategoria(p.categoria_nome);
      if (!chave) continue;
      contagens.set(chave, (contagens.get(chave) || 0) + 1);
      if (!nomesOriginais.has(chave)) {
        nomesOriginais.set(chave, p.categoria_nome);
      }
    }

    const chavesOrdenadas = Array.from(contagens.keys()).sort((a, b) => {
      const ia = ORDEM_CATEGORIAS.indexOf(a);
      const ib = ORDEM_CATEGORIAS.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b, "pt-BR");
    });

    const tiles = [
      {
        chave: "todos",
        rotulo: "Todos",
        cor: "#2563eb",
        bg: "rgba(37, 99, 235, 0.12)",
        svg: ICONES_SVG.todos,
        qtd: pontos.length,
      },
      {
        chave: "favoritos",
        rotulo: "Favoritos",
        cor: "#db2777",
        bg: "rgba(219, 39, 119, 0.12)",
        svg: ICONES_SVG.favoritos,
        qtd: favoritosIds.size,
      },
    ];

    for (const chave of chavesOrdenadas) {
      const meta = obterMetaCategoria(nomesOriginais.get(chave));
      tiles.push({
        chave,
        rotulo: meta.rotulo,
        cor: meta.cor,
        bg: meta.bg,
        svg: meta.svg,
        qtd: contagens.get(chave) || 0,
      });
    }

    return tiles;
  }, [favoritosIds.size, pontos]);

  // Pontos filtrados + distância + ordenação
  const pontosFiltrados: PontoComDistancia[] = useMemo(() => {
    const termo = normalizarTexto(busca);

    const filtrados = pontos.filter((p) => {
      const lat = Number(p.latitude);
      const lng = Number(p.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;

      const chave = chaveCategoria(p.categoria_nome);
      const bateCat =
        categoriaAtiva === "todos"
          ? true
          : categoriaAtiva === "favoritos"
            ? favoritosIds.has(Number(p.id))
            : chave === categoriaAtiva;

      if (!bateCat) return false;
      if (!termo) return true;

      return [p.nome, p.endereco, p.descricao, p.categoria_nome, p.tags].some(
        (campo) => normalizarTexto(campo).includes(termo),
      );
    });

    const comDistancia: PontoComDistancia[] = filtrados.map((p) => ({
      ...p,
      distanciaMetros: posicaoUsuario
        ? calcularDistanciaMetros(
            posicaoUsuario.lat,
            posicaoUsuario.lng,
            Number(p.latitude),
            Number(p.longitude),
          )
        : null,
    }));

    if (ordenacao === "nota") {
      comDistancia.sort(
        (a, b) =>
          Number(b.media_nota || 0) - Number(a.media_nota || 0) ||
          Number(b.total_avaliacoes || 0) - Number(a.total_avaliacoes || 0),
      );
    } else if (ordenacao === "nome") {
      comDistancia.sort((a, b) =>
        String(a.nome || "").localeCompare(String(b.nome || ""), "pt-BR"),
      );
    } else if (ordenacao === "distancia" && posicaoUsuario) {
      comDistancia.sort(
        (a, b) =>
          (a.distanciaMetros ?? Infinity) - (b.distanciaMetros ?? Infinity),
      );
    }

    return comDistancia;
  }, [busca, categoriaAtiva, favoritosIds, ordenacao, pontos, posicaoUsuario]);

  const pontosVisiveis = useMemo(
    () => pontosFiltrados.slice(0, limiteExibicao),
    [limiteExibicao, pontosFiltrados],
  );

  // Enquadra resultados no mapa (fitBounds / flyTo)
  const enquadrarResultados = useCallback((lista: Ponto[]) => {
    const mapa = mapaRef.current;
    if (!mapa) return;
    const coords = lista
      .map((p) => [Number(p.latitude), Number(p.longitude)] as [number, number])
      .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng));

    if (coords.length === 0) return;
    if (coords.length === 1) {
      mapa.flyTo(coords[0], 16, { duration: 0.75, easeLinearity: 0.22 });
      return;
    }
    const bounds = L.latLngBounds(coords);
    mapa.fitBounds(bounds, {
      padding: [46, 46],
      maxZoom: 16,
      animate: true,
      duration: 0.75,
    });
  }, []);

  // Rola até o card exato na lista ("Ver na lista ↓")
  const irParaCardNaLista = useCallback(
    (id: number) => {
      const idx = pontosFiltrados.findIndex((p) => Number(p.id) === id);
      if (idx !== -1 && idx >= limiteExibicao) {
        setLimiteExibicao(Math.ceil((idx + 1) / LIMITE_LOTE) * LIMITE_LOTE);
      }
      setPontoSelecionadoId(id);
      window.setTimeout(() => {
        const card = document.getElementById(`ponto-${id}`);
        if (card) {
          card.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 60);
    },
    [limiteExibicao, pontosFiltrados],
  );

  // Foca ponto no mapa usando zoomToShowLayer (abre clusters automaticamente)
  const focarPontoNoMapa = useCallback((id: number) => {
    setPontoSelecionadoId(id);
    const mapa = mapaRef.current;
    const marcador = marcadoresPorIdRef.current.get(id);
    if (!mapa || !marcador) return;

    const ehMobile = window.innerWidth <= 1024;
    if (ehMobile) {
      palcoMapaRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }

    const executarFoco = () => {
      mapa.invalidateSize({ animate: false });
      const garantirPopupAberto = () => {
        if (!marcador.isPopupOpen()) marcador.openPopup();
      };

      const camada = clusterRef.current as
        | (L.MarkerClusterGroup & {
            zoomToShowLayer?: (layer: L.Layer, cb: () => void) => void;
          })
        | null;

      if (usaClusterRef.current && camada?.zoomToShowLayer) {
        camada.zoomToShowLayer(marcador, () => {
          garantirPopupAberto();
          window.setTimeout(garantirPopupAberto, 220);
        });
      } else {
        mapa.once("moveend", garantirPopupAberto);
        mapa.flyTo(marcador.getLatLng(), 16, {
          duration: 0.65,
          easeLinearity: 0.22,
        });
        window.setTimeout(garantirPopupAberto, 750);
      }
    };

    if (ehMobile) {
      window.setTimeout(executarFoco, 320);
    } else {
      executarFoco();
    }
  }, []);

  // Inicializa Leaflet + MarkerClusterGroup (v2 ESM)
  useEffect(() => {
    const container = containerMapaRef.current;
    if (!container || mapaRef.current) return;

    const mapa = L.map(container, {
      zoomControl: false,
      zoomSnap: 0.55,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 160,
      wheelDebounceTime: 50,
      inertia: true,
      inertiaDeceleration: 1400,
      inertiaMaxSpeed: 1800,
      easeLinearity: 0.18,
      bounceAtZoomLimits: false,
      fadeAnimation: true,
      zoomAnimation: true,
      markerZoomAnimation: true,
    }).setView(CENTRO_ASSIS, ZOOM_PADRAO);

    L.control.zoom({ position: "bottomright" }).addTo(mapa);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      keepBuffer: 6,
      updateWhenIdle: false,
      updateWhenZooming: false,
      updateInterval: 100,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(mapa);

    usaClusterRef.current = true;
    const camada = new MarkerClusterGroup({
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      maxClusterRadius: 42,
      iconCreateFunction: (c) => {
        const qtd = c.getChildCount();
        const classe = qtd >= 20 ? "grande" : qtd >= 8 ? "medio" : "";
        return L.divIcon({
          html: `<div class="mapa-cluster ${classe}">${qtd}</div>`,
          className: "mapa-cluster-wrap",
          iconSize: [42, 42],
        });
      },
    }) as unknown as L.LayerGroup;

    camada.addTo(mapa);

    mapaRef.current = mapa;
    clusterRef.current = camada;
    setMapaPronto(true);

    const observer = new ResizeObserver(() => {
      mapa.invalidateSize({ animate: false });
    });
    observer.observe(container);

    const aoRedimensionar = () => mapa.invalidateSize({ animate: false });
    window.addEventListener("resize", aoRedimensionar);
    const rafId = window.requestAnimationFrame(aoRedimensionar);
    const timerId = window.setTimeout(aoRedimensionar, 250);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener("resize", aoRedimensionar);
      observer.disconnect();
      mapa.remove();
      mapaRef.current = null;
      clusterRef.current = null;
      marcadorUsuarioRef.current = null;
      circuloPrecisaoRef.current = null;
      setMapaPronto(false);
    };
  }, []);

  // Delega clique do botão "Ver na lista ↓" dentro dos popups do Leaflet
  useEffect(() => {
    const container = containerMapaRef.current;
    if (!container) return;

    const aoClicarPopup = (evento: MouseEvent) => {
      const alvo = evento.target as HTMLElement | null;
      const btn = alvo?.closest<HTMLElement>("[data-ir-lista-id]");
      if (!btn) return;
      const id = Number(btn.dataset.irListaId);
      if (Number.isFinite(id)) irParaCardNaLista(id);
    };

    container.addEventListener("click", aoClicarPopup);
    return () => container.removeEventListener("click", aoClicarPopup);
  }, [irParaCardNaLista]);

  useEffect(() => {
    const camada = clusterRef.current;
    if (!mapaPronto || !camada) return;

    camada.clearLayers();
    marcadoresPorIdRef.current.clear();

    const novosMarcadores: L.Marker[] = [];

    for (const ponto of pontosFiltrados) {
      const lat = Number(ponto.latitude);
      const lng = Number(ponto.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

      const meta = obterMetaCategoria(ponto.categoria_nome);
  

      const icone = L.divIcon({
        html: `<div class="mapa-pin" style="background:${meta.cor};">${meta.svg}</div><span class="mapa-pino-rotulo">${escaparHtml(ponto.nome)}</span>`,
        className: "mapa-pin-wrap",
        iconSize: [34, 34],
        iconAnchor: [17, 32],
        popupAnchor: [0, -30],
        tooltipAnchor: [14, -18],
      });

      const marcador = L.marker([lat, lng], {
        icon: icone,
        title: `${ponto.nome} — ${meta.rotulo}`,
        alt: `${ponto.nome} (${meta.rotulo})`,
      });

      marcador.bindTooltip(escaparHtml(ponto.nome), { direction: "top" });
      marcador.bindPopup(criarHtmlPopup(ponto), {
        maxWidth: 276,
        minWidth: 240,
        autoPanPaddingTopLeft: [16, 98],
        autoPanPaddingBottomRight: [52, 16],
      });

      marcador.on("click", () => {
        const idNum = Number(ponto.id);
        setPontoSelecionadoId(idNum);
        if (window.innerWidth > 1024) {
          const card = document.getElementById(`ponto-${idNum}`);
          if (card && listaRef.current) {
            const topAlvo = card.offsetTop - listaRef.current.offsetTop - 12;
            listaRef.current.scrollTo({
              top: Math.max(0, topAlvo),
              behavior: "smooth",
            });
          }
        }
      });

      novosMarcadores.push(marcador);
      marcadoresPorIdRef.current.set(Number(ponto.id), marcador);
    }

    const clusterComBatch = camada as L.MarkerClusterGroup & {
      addLayers?: (layers: L.Layer[]) => void;
    };
    if (usaClusterRef.current && typeof clusterComBatch.addLayers === "function") {
      clusterComBatch.addLayers(novosMarcadores);
    } else {
      for (const m of novosMarcadores) camada.addLayer(m);
    }
  }, [mapaPronto, pontosFiltrados]);

  useEffect(()=>{
  marcadoresPorIdRef.current.forEach((marcador, id)=>{
    const pinEl = marcador.getElement()?.querySelector(".mapa-pin");
    if (pinEl) {
      pinEl.classList.toggle('selecionado', id === Number(pontoSelecionadoId));
    }
  })
  },[pontoSelecionadoId]);

  // Suporte a ?ponto=ID e ?nome=... vindos da URL
  useEffect(() => {
    if (!mapaPronto || pontos.length === 0) return;

    const nomeParam = searchParams.get("nome")?.trim();
    if (nomeParam && !nomeParamAplicadoRef.current) {
      nomeParamAplicadoRef.current = true;
      const alvo = pontos.find(
        (p) => normalizarTexto(p.nome) === normalizarTexto(nomeParam),
      );
      if (alvo) {
        focarPontoNoMapa(Number(alvo.id));
        return;
      }
    }

    if (pontoSelecionadoId && marcadoresPorIdRef.current.has(pontoSelecionadoId)) {
      const idUrl = Number(searchParams.get("ponto"));
      if (idUrl === pontoSelecionadoId && !nomeParamAplicadoRef.current) {
        nomeParamAplicadoRef.current = true;
        focarPontoNoMapa(pontoSelecionadoId);
      }
    }
  }, [focarPontoNoMapa, mapaPronto, pontoSelecionadoId, pontos, searchParams]);

  // Atualiza pino do usuário + círculo de precisão (arrastável)
  useEffect(() => {
    const mapa = mapaRef.current;
    if (!mapaPronto || !mapa) return;

    if (marcadorUsuarioRef.current) {
      mapa.removeLayer(marcadorUsuarioRef.current);
      marcadorUsuarioRef.current = null;
    }
    if (circuloPrecisaoRef.current) {
      mapa.removeLayer(circuloPrecisaoRef.current);
      circuloPrecisaoRef.current = null;
    }

    if (!posicaoUsuario) return;

    const { lat, lng, precisao } = posicaoUsuario;

    if (precisao !== null && precisao > 30 && precisao <= 5000) {
      circuloPrecisaoRef.current = L.circle([lat, lng], {
        radius: precisao,
        color: "#2563eb",
        weight: 1.5,
        fillColor: "#2563eb",
        fillOpacity: 0.12,
        interactive: false,
      }).addTo(mapa);
    }

    const textoTooltip =
      precisao === null
        ? "Sua posição (ajustada manualmente) · arraste para mover"
        : precisao <= 100
          ? `Você está aqui (±${Math.round(precisao)} m) · arraste para ajustar`
          : `Posição aproximada (±${formatarDistancia(precisao)}) · arraste para ajustar`;

    const marcador = L.marker([lat, lng], {
      draggable: true,
      autoPan: true,
      zIndexOffset: 900,
      icon: L.divIcon({
        className: "mapa-pin-wrap",
        html: '<div class="mapa-pin-usuario"></div>',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      }),
      title: "Sua localização (arraste para ajustar)",
    })
      .bindTooltip(textoTooltip, { direction: "top" })
      .addTo(mapa);

    marcador.on("dragend", () => {
      const novaPos = marcador.getLatLng();
      setPosicaoUsuario({ lat: novaPos.lat, lng: novaPos.lng, precisao: null });
      mostrarAlerta(
        "Posição ajustada! Distâncias recalculadas.",
        "sucesso",
        2800,
      );
    });

    marcadorUsuarioRef.current = marcador;
  }, [mapaPronto, mostrarAlerta, posicaoUsuario]);

  // Limpa watchPosition ao desmontar
  const pararMonitoramentoGeo = useCallback(() => {
    if (watchGeoIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchGeoIdRef.current);
      watchGeoIdRef.current = null;
    }
    if (timerGeoRefinoRef.current !== null) {
      window.clearTimeout(timerGeoRefinoRef.current);
      timerGeoRefinoRef.current = null;
    }
  }, []);

  useEffect(() => () => pararMonitoramentoGeo(), [pararMonitoramentoGeo]);

  // Geolocalização completa com watchPosition + refinamento + fallback Assis
  function ativarGeolocalizacao() {
    if (!navigator.geolocation) {
      mostrarAlerta("Seu navegador não suporta geolocalização.", "erro", 4000);
      return;
    }

    pararMonitoramentoGeo();
    setBuscandoGeo(true);

    let melhorLeitura: { lat: number; lng: number; accuracy: number } | null =
      null;
    let finalizado = false;

    const finalizar = (erroMsg: string | null = null) => {
      if (finalizado) return;
      finalizado = true;
      pararMonitoramentoGeo();
      setBuscandoGeo(false);

      if (!melhorLeitura) {
        mostrarAlerta(
          erroMsg ||
            "Não foi possível obter sua localização. Verifique a permissão do navegador.",
          "erro",
          4500,
        );
        return;
      }

      const distCidade = calcularDistanciaMetros(
        CENTRO_ASSIS[0],
        CENTRO_ASSIS[1],
        melhorLeitura.lat,
        melhorLeitura.lng,
      );

      if (distCidade > RAIO_MAX_CIDADE_METROS) {
        setPosicaoUsuario({
          lat: CENTRO_ASSIS[0],
          lng: CENTRO_ASSIS[1],
          precisao: null,
        });
        setOrdenacao("distancia");
        mapaRef.current?.flyTo(CENTRO_ASSIS, 15.5, { duration: 0.75 });
        mostrarAlerta(
          "Seu navegador retornou uma posição fora de Assis (comum em PC sem GPS). Arraste o ponto azul para o seu local exato!",
          "info",
          6000,
        );
        return;
      }

      const zoomAlvo = melhorLeitura.accuracy > 500 ? 14 : 15.5;
      setPosicaoUsuario({
        lat: melhorLeitura.lat,
        lng: melhorLeitura.lng,
        precisao: melhorLeitura.accuracy,
      });
      setOrdenacao("distancia");
      mapaRef.current?.flyTo(
        [melhorLeitura.lat, melhorLeitura.lng],
        zoomAlvo,
        { duration: 0.75 },
      );

      if (melhorLeitura.accuracy > 500) {
        mostrarAlerta(
          `Localização aproximada (±${formatarDistancia(melhorLeitura.accuracy)}). Arraste o ponto azul para sua rua exata!`,
          "sucesso",
          5500,
        );
      } else {
        mostrarAlerta(
          `Localização encontrada (±${Math.round(melhorLeitura.accuracy)} m)! Locais ordenados por distância.`,
          "sucesso",
          3500,
        );
      }
    };

    watchGeoIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude: lat, longitude: lng, accuracy } = pos.coords;
        const precisao = Number.isFinite(accuracy) ? accuracy : 9999;

        if (!melhorLeitura || precisao < melhorLeitura.accuracy) {
          melhorLeitura = { lat, lng, accuracy: precisao };
        }
        if (precisao <= 35) {
          finalizar();
        }
      },
      (erro) => {
        if (melhorLeitura) {
          finalizar();
          return;
        }
        let msg =
          "Não foi possível obter sua localização. Verifique a permissão do navegador.";
        if (erro?.code === 1) msg = "Permissão de localização negada no navegador.";
        else if (erro?.code === 2)
          msg = "Sinal de localização indisponível no momento.";
        else if (erro?.code === 3)
          msg = "Tempo esgotado ao buscar sua localização.";
        finalizar(msg);
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 12000 },
    );

    timerGeoRefinoRef.current = window.setTimeout(() => finalizar(), 5000);
  }

  function selecionarCategoria(chave: string) {
    setCategoriaAtiva(chave);
    setLimiteExibicao(LIMITE_LOTE);

    const filtradosProx = pontos.filter((p) => {
      if (chave === "todos") return true;
      if (chave === "favoritos") return favoritosIds.has(Number(p.id));
      return chaveCategoria(p.categoria_nome) === chave;
    });
    enquadrarResultados(filtradosProx);
  }

  function resetarFiltros() {
    setCategoriaAtiva("todos");
    setBusca("");
    setLimiteExibicao(LIMITE_LOTE);
    enquadrarResultados(pontos);
  }

  // Status HUD
  const statusHud = useMemo(() => {
    let rotulo = "Todos os locais";
    let cor = "#2563eb";
    if (categoriaAtiva === "favoritos") {
      rotulo = "Seus favoritos";
      cor = "#db2777";
    } else if (categoriaAtiva !== "todos") {
      const meta = obterMetaCategoria(categoriaAtiva);
      rotulo = meta.rotulo;
      cor = meta.cor;
    }
    const sufixo = busca.trim() ? ` · "${busca.trim()}"` : "";
    return { texto: `${rotulo}${sufixo}`, cor };
  }, [busca, categoriaAtiva]);

  const restantes = pontosFiltrados.length - pontosVisiveis.length;

  return (
    <div className="flex flex-col bg-page">
      {/* Cabeçalho compacto do mapa (coordenadas + métrica total) */}
      <section
        aria-label="Cabeçalho do mapa"
        className="border-b border-line bg-surface"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-5 lg:px-8">
          <div className="min-w-0">
            <span className="hidden items-center gap-2 rounded-full border border-line bg-page px-3 py-1 text-xs font-semibold text-ink-secondary sm:inline-flex">
              <span
                aria-hidden="true"
                className="h-2 w-2 animate-pulse rounded-full bg-accent"
              />
              24°25&apos;S · 53°31&apos;O · Assis Chateaubriand, PR
            </span>
            <h1 className="font-display text-xl font-bold tracking-tight text-ink sm:mt-2 sm:text-3xl">
              Mapa Interativo
            </h1>
            <p className="hidden text-sm text-ink-secondary sm:block">
              Explore locais, serviços e rotas da cidade em tempo real
            </p>
          </div>

          <div
            aria-live="polite"
            className="flex shrink-0 items-baseline gap-1.5 rounded-xl border border-line bg-page px-3.5 py-2 sm:flex-col sm:items-end sm:gap-0 sm:rounded-2xl sm:px-5 sm:py-3"
          >
            <span className="font-display text-lg font-bold text-accent sm:text-3xl">
              {carregando ? "—" : pontos.length}
            </span>
            <span className="text-[11px] font-medium text-ink-muted sm:text-xs">
              locais
            </span>
          </div>
        </div>
      </section>

      {/* Workspace: Painel Lateral + Palco do Mapa com margem, gap e cards arredondados */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-col-reverse gap-4 px-3 py-4 sm:px-6 sm:py-5 lg:h-[calc(100dvh-165px)] lg:min-h-[640px] lg:flex-row lg:gap-5 lg:px-8">
        {/* Painel lateral */}
        <aside
          aria-label="Explorar locais"
          className="flex w-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm lg:h-full lg:w-[400px] xl:w-[430px]"
        >
          {/* Deck de categorias: carrossel horizontal no mobile, grade no desktop */}
          <div
            role="tablist"
            aria-label="Categorias do mapa"
            className="no-scrollbar flex gap-2 overflow-x-auto border-b border-line p-3 lg:grid lg:grid-cols-2 lg:overflow-visible lg:p-3.5"
          >
            {deckCategorias.map((tile) => {
              const ativo = categoriaAtiva === tile.chave;
              return (
                <button
                  key={tile.chave}
                  type="button"
                  role="tab"
                  aria-selected={ativo}
                  onClick={() => selecionarCategoria(tile.chave)}
                  className={`flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors lg:shrink ${
                    ativo
                      ? "border-accent bg-accent-soft text-ink"
                      : "border-line bg-page text-ink-secondary hover:border-line-strong hover:text-ink"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: tile.bg, color: tile.cor }}
                    dangerouslySetInnerHTML={{ __html: tile.svg }}
                  />
                  <span className="min-w-0 flex-1 truncate">{tile.rotulo}</span>
                  <span className="shrink-0 rounded-md bg-surface px-1.5 py-0.5 text-[11px] font-bold text-ink-muted">
                    {tile.qtd}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Barra de contagem e ordenação */}
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5">
            <p role="status" className="text-xs font-semibold text-ink-muted">
              {carregando
                ? "Carregando locais…"
                : pontosFiltrados.length === 1
                  ? "1 local encontrado"
                  : `${pontosFiltrados.length} locais encontrados`}
            </p>

            <div className="flex items-center gap-1.5">
              <label htmlFor="mapaOrdenar" className="sr-only">
                Ordenar locais
              </label>
              <select
                id="mapaOrdenar"
                value={ordenacao}
                onChange={(e) => {
                  setOrdenacao(e.target.value as OrdenacaoMapa);
                  setLimiteExibicao(LIMITE_LOTE);
                }}
                className="rounded-lg border border-line bg-page px-2.5 py-1.5 text-xs font-semibold text-ink focus:border-accent focus:outline-none"
              >
                <option value="relevancia">Relevância</option>
                <option value="nota">Melhor nota</option>
                <option value="nome">Nome (A–Z)</option>
                {posicaoUsuario && <option value="distancia">Mais perto</option>}
              </select>
            </div>
          </div>

          {/* Lista de locais */}
          <div
            ref={listaRef}
            role="region"
            aria-label="Lista de locais filtrados"
            className="flex-1 space-y-3 overflow-y-auto p-3.5"
          >
            {carregando ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  aria-hidden="true"
                  className="h-32 animate-pulse rounded-xl border border-line bg-page"
                />
              ))
            ) : erroCarga ? (
              <div className="rounded-xl border border-line bg-page p-6 text-center">
                <h3 className="text-sm font-bold text-ink">
                  Não foi possível carregar o mapa
                </h3>
                <p className="mt-1 text-xs text-ink-secondary">
                  Verifique sua conexão com a internet e tente novamente.
                </p>
                <button
                  type="button"
                  onClick={() => void recarregarPontos()}
                  className="mt-4 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
                >
                  Tentar novamente
                </button>
              </div>
            ) : pontosFiltrados.length === 0 ? (
              categoriaAtiva === "favoritos" && !usuario ? (
                <div className="rounded-xl border border-line bg-page p-6 text-center">
                  <h3 className="text-sm font-bold text-ink">
                    Entre para ver seus favoritos
                  </h3>
                  <p className="mt-1 text-xs text-ink-secondary">
                    Entre na sua conta para salvar e visualizar seus locais
                    favoritos no mapa.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <Link
                      href="/login"
                      className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
                    >
                      Entrar na conta
                    </Link>
                    <button
                      type="button"
                      onClick={resetarFiltros}
                      className="rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-accent"
                    >
                      Mostrar todos
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-line bg-page p-6 text-center">
                  <h3 className="text-sm font-bold text-ink">
                    Nenhum local encontrado
                  </h3>
                  <p className="mt-1 text-xs text-ink-secondary">
                    {categoriaAtiva === "favoritos"
                      ? "Você ainda não salvou nenhum local nos favoritos."
                      : "Tente buscar outro termo ou escolher outra categoria."}
                  </p>
                  <button
                    type="button"
                    onClick={resetarFiltros}
                    className="mt-4 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
                  >
                    Mostrar todos os locais
                  </button>
                </div>
              )
            ) : (
              <>
                {pontosVisiveis.map((ponto) => {
                  const meta = obterMetaCategoria(ponto.categoria_nome);
                  const nota = Number(ponto.media_nota || 0).toFixed(1);
                  const totalAv = Number(ponto.total_avaliacoes || 0);
                  const favoritado = favoritosIds.has(Number(ponto.id));
                  const selecionado =
                    Number(ponto.id) === Number(pontoSelecionadoId);
                  const googleGPS = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(String(ponto.latitude))},${encodeURIComponent(String(ponto.longitude))}`;
                  const wazeGPS = `https://waze.com/ul?ll=${encodeURIComponent(String(ponto.latitude))},${encodeURIComponent(String(ponto.longitude))}&navigate=yes`;

                  return (
                    <article
                      key={ponto.id}
                      id={`ponto-${Number(ponto.id)}`}
                      onClick={() => focarPontoNoMapa(Number(ponto.id))}
                      className={`cursor-pointer rounded-2xl border p-3.5 transition-colors ${
                        selecionado
                          ? "border-accent bg-accent-soft/45 ring-1 ring-accent"
                          : "border-line bg-page hover:border-line-strong"
                      }`}
                    >
                      <div className="flex gap-3">
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-subtle">
                          <Image
                            src={urlImagemPonto(ponto.imagem)}
                            alt={ponto.nome}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void alternarFavorito(Number(ponto.id));
                            }}
                            aria-pressed={favoritado}
                            aria-label={
                              favoritado
                                ? `Remover ${ponto.nome} dos favoritos`
                                : `Salvar ${ponto.nome} nos favoritos`
                            }
                            className={`absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full border text-xs transition-colors ${
                              favoritado
                                ? "border-rose-500 bg-rose-600 text-white"
                                : "border-line bg-surface/90 text-ink hover:text-accent"
                            }`}
                          >
                            {favoritado ? "♥" : "♡"}
                          </button>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                              style={{
                                backgroundColor: meta.bg,
                                color: meta.cor,
                              }}
                            >
                              {meta.rotulo}
                            </span>
                            <span className="text-xs font-bold text-ink">
                              <span className="text-amber-500">★</span> {nota}{" "}
                              <span className="font-normal text-ink-muted">
                                ({totalAv})
                              </span>
                            </span>
                            {ponto.distanciaMetros !== null && (
                              <span className="rounded-md bg-accent-soft px-1.5 py-0.5 text-[10px] font-bold text-accent">
                                {formatarDistancia(ponto.distanciaMetros)}
                              </span>
                            )}
                          </div>

                          <h2 className="mt-1 truncate text-sm font-bold text-ink">
                            {ponto.nome}
                          </h2>
                          <p
                            title={ponto.endereco}
                            className="truncate text-xs text-ink-muted"
                          >
                            {ponto.endereco || "Assis Chateaubriand, PR"}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                            {ponto.descricao ||
                              "Veja mais detalhes e rotas para este local."}
                          </p>
                        </div>
                      </div>

                      <div
                        className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-2.5 sm:grid-cols-4 sm:gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => focarPontoNoMapa(Number(ponto.id))}
                          className="min-h-[36px] rounded-lg bg-accent px-2 py-1.5 text-xs font-semibold text-accent-contrast transition-colors hover:bg-accent-hover sm:min-h-0 sm:text-[11px]"
                        >
                          No mapa
                        </button>
                        <a
                          href={googleGPS}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-[36px] items-center justify-center rounded-lg border border-line bg-surface px-2 py-1.5 text-center text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent sm:min-h-0 sm:text-[11px]"
                        >
                          Maps
                        </a>
                        <a
                          href={wazeGPS}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-[36px] items-center justify-center rounded-lg border border-line bg-surface px-2 py-1.5 text-center text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent sm:min-h-0 sm:text-[11px]"
                        >
                          Waze
                        </a>
                        <Link
                          href={`/servicos/${ponto.id}`}
                          className="flex min-h-[36px] items-center justify-center rounded-lg border border-line bg-surface px-2 py-1.5 text-center text-xs font-semibold text-accent transition-colors hover:border-accent sm:min-h-0 sm:text-[11px]"
                        >
                          Avaliar
                        </Link>
                      </div>
                    </article>
                  );
                })}

                {restantes > 0 && (
                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        setLimiteExibicao((atual) => atual + LIMITE_LOTE)
                      }
                      className="w-full rounded-xl border border-line bg-page px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      Mostrar mais ({Math.min(LIMITE_LOTE, restantes)} de{" "}
                      {restantes} restantes)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </aside>

        {/* Palco do Mapa com HUD completo */}
        <section
          ref={palcoMapaRef}
          aria-label="Mapa interativo de Assis Chateaubriand"
          className={`relative h-[62dvh] min-h-[440px] w-full shrink-0 overflow-hidden rounded-2xl border border-line shadow-sm lg:h-full lg:min-h-0 lg:flex-1 ${
            mostrarNomes ? "mapa-exibir-nomes" : ""
          }`}
        >
          {/* HUD Busca flutuante */}
          <div className="pointer-events-auto absolute top-3 right-3 left-3 z-[450] flex items-center gap-2 rounded-2xl border border-line bg-surface/95 px-3.5 py-2 shadow-lg backdrop-blur-md sm:max-w-md">
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0 text-ink-muted"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <label htmlFor="mapaBusca" className="sr-only">
              Buscar local, rua, bairro ou tag
            </label>
            <input
              ref={campoBuscaRef}
              id="mapaBusca"
              type="search"
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value);
                setLimiteExibicao(LIMITE_LOTE);
              }}
              placeholder="Buscar local, rua ou tag…"
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-ink-muted focus:outline-none sm:text-sm"
            />
            {busca ? (
              <button
                type="button"
                onClick={() => {
                  setBusca("");
                  campoBuscaRef.current?.focus();
                }}
                aria-label="Limpar busca"
                className="rounded-md px-1.5 py-0.5 text-xs font-bold text-ink-muted hover:bg-subtle hover:text-ink"
              >
                ×
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className="hidden rounded border border-line bg-page px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-muted sm:inline-block"
              >
                /
              </kbd>
            )}
            <span
              aria-live="polite"
              className="shrink-0 rounded-lg bg-accent-soft px-2 py-1 text-[11px] font-bold text-accent"
            >
              {pontosFiltrados.length}
              <span className="hidden sm:inline"> no mapa</span>
            </span>
          </div>

          {/* HUD Controles flutuantes (Perto de mim, Nomes, Enquadrar) */}
          <div
            role="group"
            aria-label="Controles do mapa"
            className="pointer-events-auto absolute top-[62px] right-3 left-3 z-[450] flex flex-wrap items-center gap-2 sm:top-3 sm:left-auto lg:flex-col lg:items-end"
          >
            <button
              type="button"
              disabled={buscandoGeo}
              onClick={ativarGeolocalizacao}
              title="Usar minha localização para ordenar por distância"
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold shadow-md backdrop-blur-md transition-colors ${
                posicaoUsuario
                  ? "border-accent bg-accent text-accent-contrast"
                  : "border-line bg-surface/95 text-ink hover:border-accent hover:text-accent"
              }`}
            >
              <svg
                aria-hidden="true"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                <circle cx="12" cy="12" r="7" />
              </svg>
              <span>{buscandoGeo ? "Localizando..." : "Perto de mim"}</span>
            </button>

            <button
              type="button"
              aria-pressed={mostrarNomes}
              onClick={() => setMostrarNomes((v) => !v)}
              title="Mostrar ou ocultar nomes dos pontos no mapa"
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold shadow-md backdrop-blur-md transition-colors ${
                mostrarNomes
                  ? "border-accent bg-accent text-accent-contrast"
                  : "border-line bg-surface/95 text-ink hover:border-accent hover:text-accent"
              }`}
            >
              <svg
                aria-hidden="true"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                <line x1="7" y1="7" x2="7.01" y2="7" />
              </svg>
              <span>Nomes</span>
            </button>

            <button
              type="button"
              onClick={() => enquadrarResultados(pontosFiltrados)}
              title="Enquadrar todos os pontos filtrados"
              aria-label="Enquadrar resultados"
              className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-line bg-surface/95 px-3 py-2 text-xs font-semibold text-ink shadow-md backdrop-blur-md transition-colors hover:border-accent hover:text-accent"
            >
              <svg
                aria-hidden="true"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </button>
          </div>

          {/* HUD Status chip + Atalho "Ver lista ↓" no mobile */}
          <div className="pointer-events-none absolute right-14 bottom-4 left-3 z-[450] flex flex-wrap items-center gap-2">
            <div
              aria-live="polite"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/95 px-3.5 py-1.5 text-xs font-semibold text-ink shadow-md backdrop-blur-md"
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: statusHud.cor }}
              />
              <span className="max-w-[180px] truncate sm:max-w-none">
                {statusHud.texto}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                listaRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                })
              }
              className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-accent-contrast shadow-md lg:hidden"
            >
              Ver lista ↓
            </button>
          </div>

          {/* Canvas do Leaflet (absolute inset-0 garante altura real em qualquer tela; className estático) */}
          <div
            ref={containerMapaRef}
            id="mapa"
            className="absolute inset-0 h-full w-full"
          />
        </section>
      </div>
    </div>
  );
}
