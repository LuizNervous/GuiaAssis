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
import {
  CENTRO_ASSIS,
  ICONES_SVG,
  LIMITE_LOTE,
  ORDEM_CATEGORIAS,
  RAIO_MAX_CIDADE_METROS,
  ZOOM_PADRAO,
  calcularDistanciaMetros,
  chaveCategoria,
  criarHtmlPopup,
  escaparHtml,
  formatarDistancia,
  normalizarTexto,
  obterMetaCategoria,
  type OrdenacaoMapa,
  type PosicaoUsuario,
} from "@/lib/mapaUtils";
import type { Ponto } from "@/types";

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
  const [bairroAtivo, setBairroAtivo] = useState<string>(() => {
    const bParam = searchParams.get("bairro");
    return bParam ? normalizarTexto(bParam) : "todos";
  });
  const [subcategoriaAtiva, setSubcategoriaAtiva] = useState<string>(() => {
    const subParam = searchParams.get("subcategoria");
    return subParam ? normalizarTexto(subParam) : "todos";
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
    if (pontosIniciais.length > 0) return;
    let ativo = true;

    async function buscarPontosIniciais() {
      try {
        const lista = await listarPontos(0);
        if (!ativo) return;
        setPontos(Array.isArray(lista) ? lista : []);
      } catch {
        if (!ativo) return;
        setErroCarga(true);
        mostrarAlerta("Não foi possível carregar os pontos do mapa.", "erro");
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void buscarPontosIniciais();
    return () => {
      ativo = false;
    };
  }, [mostrarAlerta, pontosIniciais.length]);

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

  const bairrosDisponiveis = useMemo(() => {
    const mapa = new Map<string, { rotulo: string; qtd: number }>();
    for (const p of pontos) {
      const b = p.bairro?.trim();
      if (!b) continue;
      const chave = normalizarTexto(b);
      const atual = mapa.get(chave);
      if (atual) atual.qtd += 1;
      else mapa.set(chave, { rotulo: b, qtd: 1 });
    }
    return Array.from(mapa.entries()).sort((a, b) =>
      a[1].rotulo.localeCompare(b[1].rotulo, "pt-BR"),
    );
  }, [pontos]);

  const subcategoriasDisponiveis = useMemo(() => {
    const mapa = new Map<string, { rotulo: string; qtd: number }>();
    for (const p of pontos) {
      const chaveCat = chaveCategoria(p.categoria_nome);
      const bateCat =
        categoriaAtiva === "todos"
          ? true
          : categoriaAtiva === "favoritos"
            ? favoritosIds.has(Number(p.id))
            : chaveCat === categoriaAtiva;
      if (!bateCat) continue;
      const sub = p.subcategoria?.trim();
      if (!sub) continue;
      const chave = normalizarTexto(sub);
      const atual = mapa.get(chave);
      if (atual) atual.qtd += 1;
      else mapa.set(chave, { rotulo: sub, qtd: 1 });
    }
    return Array.from(mapa.entries()).sort((a, b) =>
      a[1].rotulo.localeCompare(b[1].rotulo, "pt-BR"),
    );
  }, [categoriaAtiva, favoritosIds, pontos]);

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
      if (
        bairroAtivo !== "todos" &&
        normalizarTexto(p.bairro) !== bairroAtivo
      ) {
        return false;
      }
      if (
        subcategoriaAtiva !== "todos" &&
        normalizarTexto(p.subcategoria) !== subcategoriaAtiva
      ) {
        return false;
      }
      if (!termo) return true;

      return [
        p.nome,
        p.endereco,
        p.bairro,
        p.subcategoria,
        p.descricao,
        p.categoria_nome,
        p.tags,
      ].some((campo) => normalizarTexto(campo).includes(termo));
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
  }, [
    bairroAtivo,
    busca,
    categoriaAtiva,
    favoritosIds,
    ordenacao,
    pontos,
    posicaoUsuario,
    subcategoriaAtiva,
  ]);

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

  // Anima o mapa até o marcador (puro efeito no Leaflet, sem setState)
  const animarFocoNoMapa = useCallback((id: number) => {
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

  // Foca ponto no mapa usando zoomToShowLayer (abre clusters automaticamente)
  const focarPontoNoMapa = useCallback(
    (id: number) => {
      setPontoSelecionadoId(id);
      animarFocoNoMapa(id);
    },
    [animarFocoNoMapa],
  );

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
        const quadro = window.requestAnimationFrame(() =>
          focarPontoNoMapa(Number(alvo.id)),
        );
        return () => window.cancelAnimationFrame(quadro);
      }
    }

    if (pontoSelecionadoId && marcadoresPorIdRef.current.has(pontoSelecionadoId)) {
      const idUrl = Number(searchParams.get("ponto"));
      if (idUrl === pontoSelecionadoId && !nomeParamAplicadoRef.current) {
        nomeParamAplicadoRef.current = true;
        animarFocoNoMapa(pontoSelecionadoId);
      }
    }
  }, [
    animarFocoNoMapa,
    focarPontoNoMapa,
    mapaPronto,
    pontoSelecionadoId,
    pontos,
    searchParams,
  ]);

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
    setSubcategoriaAtiva("todos");
    setLimiteExibicao(LIMITE_LOTE);

    const filtradosProx = pontos.filter((p) => {
      if (bairroAtivo !== "todos" && normalizarTexto(p.bairro) !== bairroAtivo) {
        return false;
      }
      if (chave === "todos") return true;
      if (chave === "favoritos") return favoritosIds.has(Number(p.id));
      return chaveCategoria(p.categoria_nome) === chave;
    });
    enquadrarResultados(filtradosProx);
  }

  function resetarFiltros() {
    setCategoriaAtiva("todos");
    setBairroAtivo("todos");
    setSubcategoriaAtiva("todos");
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
    const partes = [rotulo];
    if (subcategoriaAtiva !== "todos") {
      const subItem = subcategoriasDisponiveis.find(
        ([k]) => k === subcategoriaAtiva,
      );
      if (subItem) partes.push(subItem[1].rotulo);
    }
    if (bairroAtivo !== "todos") {
      const bItem = bairrosDisponiveis.find(([k]) => k === bairroAtivo);
      if (bItem) partes.push(bItem[1].rotulo);
    }
    if (busca.trim()) partes.push(`"${busca.trim()}"`);
    return { texto: partes.join(" · "), cor };
  }, [
    bairroAtivo,
    bairrosDisponiveis,
    busca,
    categoriaAtiva,
    subcategoriaAtiva,
    subcategoriasDisponiveis,
  ]);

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

          {/* Filtros secundários de bairro e subcategoria quando disponíveis */}
          {(bairrosDisponiveis.length > 0 ||
            subcategoriasDisponiveis.length > 0) && (
            <div className="grid grid-cols-1 gap-2 border-b border-line bg-page/55 px-3.5 py-2.5 sm:grid-cols-2 lg:grid-cols-2">
              {bairrosDisponiveis.length > 0 && (
                <div>
                  <label htmlFor="mapaFiltroBairro" className="sr-only">
                    Filtrar por bairro
                  </label>
                  <select
                    id="mapaFiltroBairro"
                    value={bairroAtivo}
                    onChange={(e) => {
                      setBairroAtivo(e.target.value);
                      setLimiteExibicao(LIMITE_LOTE);
                    }}
                    className="w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink focus:border-accent focus:outline-none"
                  >
                    <option value="todos">Todos os bairros</option>
                    {bairrosDisponiveis.map(([chave, info]) => (
                      <option key={chave} value={chave}>
                        {info.rotulo} ({info.qtd})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {subcategoriasDisponiveis.length > 0 && (
                <div>
                  <label htmlFor="mapaFiltroSubcategoria" className="sr-only">
                    Filtrar por subcategoria
                  </label>
                  <select
                    id="mapaFiltroSubcategoria"
                    value={subcategoriaAtiva}
                    onChange={(e) => {
                      setSubcategoriaAtiva(e.target.value);
                      setLimiteExibicao(LIMITE_LOTE);
                    }}
                    className="w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink focus:border-accent focus:outline-none"
                  >
                    <option value="todos">Todas subcategorias</option>
                    {subcategoriasDisponiveis.map(([chave, info]) => (
                      <option key={chave} value={chave}>
                        {info.rotulo} ({info.qtd})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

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
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              <span
                                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
                                style={{
                                  backgroundColor: meta.bg,
                                  color: meta.cor,
                                }}
                              >
                                <span
                                  aria-hidden="true"
                                  className="inline-flex shrink-0 [&>svg]:h-2.5 [&>svg]:w-2.5"
                                  dangerouslySetInnerHTML={{ __html: meta.svg }}
                                />
                                {meta.rotulo}
                              </span>
                              {ponto.subcategoria?.trim() && (
                                <span className="max-w-[110px] truncate whitespace-nowrap rounded-full border border-line bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-ink-secondary">
                                  {ponto.subcategoria.trim()}
                                </span>
                              )}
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
                              title={
                                favoritado
                                  ? "Remover dos favoritos"
                                  : "Salvar nos favoritos"
                              }
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200 hover:scale-105 active:scale-90 ${
                                favoritado
                                  ? "border-rose-500 bg-rose-600 text-white shadow-sm"
                                  : "border-line bg-surface text-ink-muted hover:border-accent hover:text-accent"
                              }`}
                            >
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                className="h-4 w-4"
                                fill={favoritado ? "currentColor" : "none"}
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                              </svg>
                            </button>
                          </div>

                          <h2 className="mt-1 truncate text-sm font-bold text-ink">
                            {ponto.nome}
                          </h2>
                          <p
                            title={ponto.endereco}
                            className="truncate text-xs text-ink-muted"
                          >
                            {ponto.bairro?.trim() &&
                            !(ponto.endereco || "")
                              .toLowerCase()
                              .includes(ponto.bairro.trim().toLowerCase())
                              ? `${ponto.endereco || "Assis Chateaubriand, PR"} · ${ponto.bairro.trim()}`
                              : ponto.endereco || "Assis Chateaubriand, PR"}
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
              Buscar local, rua, bairro, subcategoria ou tag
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
              placeholder="Buscar local, rua, bairro ou subcategoria…"
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-ink-muted focus:outline-none sm:text-sm [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
            />
            {busca ? (
              <button
                type="button"
                onClick={() => {
                  setBusca("");
                  campoBuscaRef.current?.focus();
                }}
                aria-label="Limpar busca"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-accent transition-colors hover:bg-accent-soft hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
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
