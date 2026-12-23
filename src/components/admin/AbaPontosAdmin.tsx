"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useToast } from "@/contexts/ToastContext";
import {
  criarPontoAdmin,
  editarPontoAdmin,
  excluirPontoAdmin,
} from "@/lib/adminApi";
import { ApiError } from "@/lib/api";
import { urlImagemPonto } from "@/lib/imagens";
import {
  BAIRROS_ASSIS_SUGERIDOS,
  sugerirSubcategoriasParaCategoria,
} from "@/lib/pontoUtils";
import type { Categoria, Ponto } from "@/types";
import { ImportadorLotePontos } from "./ImportadorLotePontos";

const MapaSeletorDinamico = dynamic(
  () =>
    import("./MapaSeletorCoordenadas").then(
      (mod) => mod.MapaSeletorCoordenadas,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="skeleton-shimmer h-72 w-full rounded-xl border border-line sm:h-80 lg:h-[380px]" />
    ),
  },
);

const IMG_MAX_BYTES = 5 * 1024 * 1024;
const IMG_TIPOS = new Set(["image/jpeg", "image/png", "image/webp"]);

const EXTENSAO_POR_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function formatarTamanhoArquivo(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function garantirNomeArquivoImagem(arq: File): File {
  const nomeAtual = arq.name?.trim();
  if (nomeAtual && nomeAtual.toLowerCase() !== "image.png") {
    return arq;
  }
  const ext = EXTENSAO_POR_MIME[arq.type] || "png";
  const agora = new Date();
  const carimbo = [
    String(agora.getHours()).padStart(2, "0"),
    String(agora.getMinutes()).padStart(2, "0"),
    String(agora.getSeconds()).padStart(2, "0"),
  ].join("");
  return new File([arq], `imagem-colada-${carimbo}.${ext}`, {
    type: arq.type,
    lastModified: Date.now(),
  });
}

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function extrairCoordenadasDeTexto(
  texto: string,
): { lat: number; lng: number } | null {
  // Suporta URLs do Google Maps (@lat,lng ou q=lat,lng ou !3dlat!4dlng) e pares "lat, lng"
  const padroes = [
    /@(-?\d+\.\d+),(-?\d+\.\d+)/,
    /[?&](?:q|ll|destination)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/,
    /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
    /(-?\d{1,2}\.\d+)\s*[,;\s]\s*(-?\d{1,3}\.\d+)/,
  ];
  for (const regex of padroes) {
    const match = texto.match(regex);
    if (match) {
      const lat = Number(match[1]);
      const lng = Number(match[2]);
      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
      }
    }
  }
  return null;
}

interface AbaPontosAdminProps {
  pontos: Ponto[];
  categorias: Categoria[];
  filtroCategoriaInicial?: string;
  solicitacaoEdicao?: { id: number; seq: number } | null;
  aoAtualizarDados: () => Promise<void>;
}

export function AbaPontosAdmin({
  pontos,
  categorias,
  filtroCategoriaInicial = "",
  solicitacaoEdicao = null,
  aoAtualizarDados,
}: AbaPontosAdminProps) {
  const { mostrarAlerta } = useToast();

  const [busca, setBusca] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState(
    filtroCategoriaInicial,
  );
  const [mostrarForm, setMostrarForm] = useState(false);
  const [mostrarImportador, setMostrarImportador] = useState(false);
  const [editando, setEditando] = useState<Ponto | null>(null);

  // Campos do formulário
  const [nome, setNome] = useState("");
  const [endereco, setEndereco] = useState("");
  const [idCategoria, setIdCategoria] = useState("");
  const [descricao, setDescricao] = useState("");
  const [telefone, setTelefone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [horarioFuncionamento, setHorarioFuncionamento] = useState("");
  const [siteOuInstagram, setSiteOuInstagram] = useState("");
  const [bairro, setBairro] = useState("");
  const [subcategoria, setSubcategoria] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [linkMapsHelper, setLinkMapsHelper] = useState("");
  const [arquivoImagem, setArquivoImagem] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [arrastandoImagem, setArrastandoImagem] = useState(false);
  const [imagemAmpliada, setImagemAmpliada] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [excluindoId, setExcluindoId] = useState<number | null>(null);

  const inputArquivoRef = useRef<HTMLInputElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    previewUrlRef.current = previewUrl;
  }, [previewUrl]);

  const [filtroInicialAnterior, setFiltroInicialAnterior] = useState(
    filtroCategoriaInicial,
  );
  if (filtroCategoriaInicial !== filtroInicialAnterior) {
    setFiltroInicialAnterior(filtroCategoriaInicial);
    setFiltroCategoria(filtroCategoriaInicial);
  }

  const [ultimaSeqEdicao, setUltimaSeqEdicao] = useState<number>(0);
  if (solicitacaoEdicao && solicitacaoEdicao.seq !== ultimaSeqEdicao) {
    const alvo = pontos.find(
      (p) => Number(p.id) === Number(solicitacaoEdicao.id),
    );
    setUltimaSeqEdicao(solicitacaoEdicao.seq);
    if (alvo) {
      setEditando(alvo);
      setNome(alvo.nome);
      setEndereco(alvo.endereco);
      setIdCategoria(String(alvo.id_categoria));
      setDescricao(alvo.descricao || "");
      setTelefone(alvo.telefone || "");
      setWhatsapp(alvo.whatsapp || "");
      setHorarioFuncionamento(alvo.horario_funcionamento || "");
      setSiteOuInstagram(alvo.site_ou_instagram || "");
      setBairro(alvo.bairro || "");
      setSubcategoria(alvo.subcategoria || "");
      setLatitude(String(alvo.latitude));
      setLongitude(String(alvo.longitude));
      setLinkMapsHelper("");
      setArquivoImagem(null);
      setPreviewUrl(urlImagemPonto(alvo.imagem));
      setMostrarForm(true);
    }
  }

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const pontosFiltrados = useMemo(() => {
    const termo = normalizar(busca);
    return pontos.filter((p) => {
      if (filtroCategoria && String(p.id_categoria) !== filtroCategoria) {
        return false;
      }
      if (!termo) return true;
      return normalizar(
        `${p.nome} ${p.endereco} ${p.bairro || ""} ${p.subcategoria || ""} ${p.categoria_nome} ${p.telefone || ""} ${p.whatsapp || ""} ${p.descricao || ""}`,
      ).includes(termo);
    });
  }, [busca, filtroCategoria, pontos]);

  const nomeCategoriaSelecionada = useMemo(
    () =>
      categorias.find((c) => String(c.id) === idCategoria)?.nome ?? "",
    [categorias, idCategoria],
  );

  const sugestoesSubcategoria = useMemo(
    () => sugerirSubcategoriasParaCategoria(nomeCategoriaSelecionada),
    [nomeCategoriaSelecionada],
  );

  function abrirNovoPonto() {
    setEditando(null);
    setNome("");
    setEndereco("");
    setIdCategoria(categorias[0] ? String(categorias[0].id) : "");
    setDescricao("");
    setTelefone("");
    setWhatsapp("");
    setHorarioFuncionamento("");
    setSiteOuInstagram("");
    setBairro("");
    setSubcategoria("");
    setLatitude("-24.418300");
    setLongitude("-53.521000");
    setLinkMapsHelper("");
    setArquivoImagem(null);
    setPreviewUrl(null);
    setMostrarForm(true);
  }

  const abrirEdicao = useCallback((ponto: Ponto) => {
    setEditando(ponto);
    setNome(ponto.nome);
    setEndereco(ponto.endereco);
    setIdCategoria(String(ponto.id_categoria));
    setDescricao(ponto.descricao || "");
    setTelefone(ponto.telefone || "");
    setWhatsapp(ponto.whatsapp || "");
    setHorarioFuncionamento(ponto.horario_funcionamento || "");
    setSiteOuInstagram(ponto.site_ou_instagram || "");
    setBairro(ponto.bairro || "");
    setSubcategoria(ponto.subcategoria || "");
    setLatitude(String(ponto.latitude));
    setLongitude(String(ponto.longitude));
    setLinkMapsHelper("");
    setArquivoImagem(null);
    setPreviewUrl(urlImagemPonto(ponto.imagem));
    setMostrarForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (solicitacaoEdicao?.seq) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [solicitacaoEdicao?.seq]);

  function fecharFormulario() {
    setMostrarForm(false);
    setEditando(null);
    setArquivoImagem(null);
    setPreviewUrl(null);
    setArrastandoImagem(false);
    setImagemAmpliada(false);
  }

  const processarArquivoImagem = useCallback(
    (
      arq: File,
      origem: "arquivo" | "colar" | "arrastar" = "arquivo",
    ): boolean => {
      if (!IMG_TIPOS.has(arq.type)) {
        mostrarAlerta("Envie uma imagem JPEG, PNG ou WebP.", "erro");
        return false;
      }
      if (arq.size > IMG_MAX_BYTES) {
        mostrarAlerta("A imagem é grande demais (máximo 5 MB).", "erro");
        return false;
      }

      const arquivoFinal =
        origem === "colar" ? garantirNomeArquivoImagem(arq) : arq;

      if (previewUrlRef.current?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrlRef.current);
      }

      setArquivoImagem(arquivoFinal);
      setPreviewUrl(URL.createObjectURL(arquivoFinal));

      if (origem === "colar") {
        mostrarAlerta(
          "Imagem colada da área de transferência!",
          "sucesso",
          2500,
        );
      } else if (origem === "arrastar") {
        mostrarAlerta("Imagem carregada com sucesso!", "sucesso", 2200);
      }
      return true;
    },
    [mostrarAlerta],
  );

  function aoEscolherImagem(e: React.ChangeEvent<HTMLInputElement>) {
    const arq = e.target.files?.[0];
    if (!arq) return;
    const ok = processarArquivoImagem(arq, "arquivo");
    if (!ok) {
      e.target.value = "";
    }
  }

  function limparNovaImagem() {
    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setArquivoImagem(null);
    setPreviewUrl(editando ? urlImagemPonto(editando.imagem) : null);
    if (inputArquivoRef.current) {
      inputArquivoRef.current.value = "";
    }
  }

  async function colarImagemBotao() {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.read !== "function"
    ) {
      mostrarAlerta(
        "Use o atalho Ctrl + V no teclado para colar a imagem copiada.",
        "info",
        3200,
      );
      return;
    }

    try {
      const itens = await navigator.clipboard.read();
      for (const item of itens) {
        const tipoSuportado = item.types.find((t) => IMG_TIPOS.has(t));
        if (tipoSuportado) {
          const blob = await item.getType(tipoSuportado);
          const ext = EXTENSAO_POR_MIME[tipoSuportado] || "png";
          const arq = new File([blob], `image.${ext}`, {
            type: tipoSuportado,
          });
          processarArquivoImagem(arq, "colar");
          return;
        }
        const tipoImagemOutro = item.types.find((t) => t.startsWith("image/"));
        if (tipoImagemOutro) {
          mostrarAlerta("Envie uma imagem JPEG, PNG ou WebP.", "erro");
          return;
        }
      }
      mostrarAlerta(
        "Nenhuma imagem encontrada na área de transferência. Copie uma imagem e pressione Ctrl + V.",
        "info",
        3200,
      );
    } catch {
      mostrarAlerta(
        "Permissão bloqueada pelo navegador. Pressione Ctrl + V diretamente na página para colar.",
        "info",
        3500,
      );
    }
  }

  // Permite colar imagens com Ctrl + V em qualquer lugar enquanto o formulário estiver aberto
  useEffect(() => {
    if (!mostrarForm) return;

    function aoColarNaPagina(evento: ClipboardEvent) {
      const clipboardData = evento.clipboardData;
      if (!clipboardData) return;

      let arquivoEncontrado: File | null = null;
      const itens = Array.from(clipboardData.items || []);
      for (const item of itens) {
        if (item.kind === "file" && item.type.startsWith("image/")) {
          const arq = item.getAsFile();
          if (arq) {
            arquivoEncontrado = arq;
            break;
          }
        }
      }

      if (!arquivoEncontrado && clipboardData.files?.length) {
        const arqLista = Array.from(clipboardData.files).find((f) =>
          f.type.startsWith("image/"),
        );
        if (arqLista) arquivoEncontrado = arqLista;
      }

      if (!arquivoEncontrado) return;

      const ativo = document.activeElement;
      const emCampoTexto =
        ativo instanceof HTMLInputElement ||
        ativo instanceof HTMLTextAreaElement ||
        (ativo instanceof HTMLElement && ativo.isContentEditable);
      const temTextoPlano = Boolean(
        clipboardData.getData("text/plain")?.trim(),
      );

      // Se o admin está colando texto em um input/textarea, não interfere
      if (emCampoTexto && temTextoPlano) return;

      evento.preventDefault();
      processarArquivoImagem(arquivoEncontrado, "colar");
    }

    window.addEventListener("paste", aoColarNaPagina);
    return () => window.removeEventListener("paste", aoColarNaPagina);
  }, [mostrarForm, processarArquivoImagem]);

  // Fecha o lightbox com a tecla Escape
  useEffect(() => {
    if (!imagemAmpliada) return;
    function aoPressionarTecla(e: KeyboardEvent) {
      if (e.key === "Escape") setImagemAmpliada(false);
    }
    window.addEventListener("keydown", aoPressionarTecla);
    return () => window.removeEventListener("keydown", aoPressionarTecla);
  }, [imagemAmpliada]);

  function aplicarColarMaps() {
    const extraido = extrairCoordenadasDeTexto(linkMapsHelper);
    if (!extraido) {
      mostrarAlerta(
        "Não encontrei coordenadas válidas nesse texto ou link do Google Maps.",
        "erro",
      );
      return;
    }
    setLatitude(String(extraido.lat));
    setLongitude(String(extraido.lng));
    setLinkMapsHelper("");
    mostrarAlerta(
      `Coordenadas extraídas: ${extraido.lat}, ${extraido.lng}`,
      "sucesso",
      2800,
    );
  }

  async function salvarPonto(evento: React.FormEvent) {
    evento.preventDefault();

    const nomeLimpo = nome.trim();
    const endLimpo = endereco.trim();
    const latNum = Number(latitude.replace(",", "."));
    const lngNum = Number(longitude.replace(",", "."));

    if (!nomeLimpo || !endLimpo || !idCategoria) {
      mostrarAlerta("Preencha nome, endereço e categoria.", "erro");
      return;
    }
    if (
      !Number.isFinite(latNum) ||
      !Number.isFinite(lngNum) ||
      latNum < -90 ||
      latNum > 90 ||
      lngNum < -180 ||
      lngNum > 180
    ) {
      mostrarAlerta("Latitude ou longitude inválida.", "erro");
      return;
    }
    if (!editando && !arquivoImagem) {
      mostrarAlerta(
        "Selecione uma imagem JPEG, PNG ou WebP para o novo ponto.",
        "erro",
      );
      return;
    }

    const formData = new FormData();
    formData.append("nome", nomeLimpo);
    formData.append("endereco", endLimpo);
    formData.append("descricao", descricao.trim());
    formData.append("id_categoria", idCategoria);
    formData.append("latitude", String(latNum));
    formData.append("longitude", String(lngNum));
    formData.append("telefone", telefone.trim());
    formData.append("whatsapp", whatsapp.trim());
    formData.append("horario_funcionamento", horarioFuncionamento.trim());
    formData.append("site_ou_instagram", siteOuInstagram.trim());
    formData.append("bairro", bairro.trim());
    formData.append("subcategoria", subcategoria.trim());
    if (arquivoImagem) {
      formData.append("imagem", arquivoImagem);
    }

    setSalvando(true);
    try {
      const resp = editando
        ? await editarPontoAdmin(editando.id, formData)
        : await criarPontoAdmin(formData);

      mostrarAlerta(
        resp.mensagem ||
          (editando ? "Ponto atualizado!" : "Ponto criado com sucesso!"),
        "sucesso",
        3200,
      );
      fecharFormulario();
      await aoAtualizarDados();
    } catch (erro) {
      const msg =
        erro instanceof ApiError
          ? erro.message
          : "Não foi possível salvar o ponto agora.";
      mostrarAlerta(msg, "erro", 5000);
    } finally {
      setSalvando(false);
    }
  }

  async function excluirPonto(ponto: Ponto) {
    if (
      !window.confirm(
        `Excluir permanentemente "${ponto.nome}"? Todas as avaliações e favoritos desse ponto também serão removidos.`,
      )
    ) {
      return;
    }

    setExcluindoId(ponto.id);
    try {
      const resp = await excluirPontoAdmin(ponto.id);
      mostrarAlerta(resp.mensagem || "Ponto excluído.", "sucesso", 3000);
      if (editando?.id === ponto.id) fecharFormulario();
      await aoAtualizarDados();
    } catch (erro) {
      const msg =
        erro instanceof ApiError
          ? erro.message
          : "Erro ao excluir o ponto.";
      mostrarAlerta(msg, "erro", 4500);
    } finally {
      setExcluindoId(null);
    }
  }

  const latParsed = Number(latitude.replace(",", "."));
  const lngParsed = Number(longitude.replace(",", "."));
  const latMapa = Number.isFinite(latParsed) ? latParsed : null;
  const lngMapa = Number.isFinite(lngParsed) ? lngParsed : null;

  return (
    <div className="space-y-6">
      {/* Barra superior */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-ink">
            Pontos e Locais ({pontosFiltrados.length})
          </h2>
          <p className="text-xs text-ink-muted">
            Cadastre novos locais com seletor visual no mapa ou edite registros
            existentes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMostrarForm(false);
              setMostrarImportador((v) => !v);
            }}
            className="btn-sutil inline-flex min-h-[42px] items-center justify-center rounded-xl border border-line bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
          >
            {mostrarImportador
              ? "Fechar importador"
              : "Importar em lote (JSON/CSV)"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMostrarImportador(false);
              if (mostrarForm) {
                fecharFormulario();
              } else {
                abrirNovoPonto();
              }
            }}
            className="btn-moderno inline-flex min-h-[42px] items-center justify-center rounded-xl bg-accent px-5 py-2.5 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
          >
            {mostrarForm ? "Fechar formulário" : "+ Novo ponto"}
          </button>
        </div>
      </div>

      {/* Importador em lote (JSON / CSV) */}
      {mostrarImportador && (
        <ImportadorLotePontos
          pontosExistentes={pontos}
          categoriasExistentes={categorias}
          aoConcluirImportacao={aoAtualizarDados}
          aoFechar={() => setMostrarImportador(false)}
        />
      )}

      {/* Formulário de Criação / Edição */}
      {mostrarForm && (
        <section className="anim-card-in rounded-2xl border border-accent/40 bg-surface p-6">
          <h3 className="text-lg font-bold text-ink">
            {editando ? `Editando: ${editando.nome}` : "Cadastrar novo ponto"}
          </h3>

          <form onSubmit={salvarPonto} className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="ponto-nome"
                  className="mb-1 block text-xs font-semibold text-ink"
                >
                  Nome do local *
                </label>
                <input
                  id="ponto-nome"
                  type="text"
                  required
                  maxLength={100}
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex.: Praça dos Pioneiros"
                  className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="ponto-categoria"
                  className="mb-1 block text-xs font-semibold text-ink"
                >
                  Categoria *
                </label>
                <select
                  id="ponto-categoria"
                  required
                  value={idCategoria}
                  onChange={(e) => setIdCategoria(e.target.value)}
                  className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
                >
                  <option value="">Selecione uma categoria</option>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="ponto-endereco"
                  className="mb-1 block text-xs font-semibold text-ink"
                >
                  Endereço *
                </label>
                <input
                  id="ponto-endereco"
                  type="text"
                  required
                  maxLength={255}
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Av. Tupãssi, 1234 — Centro"
                  className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="ponto-descricao"
                  className="mb-1 block text-xs font-semibold text-ink"
                >
                  Descrição (até 1000 caracteres)
                </label>
                <textarea
                  id="ponto-descricao"
                  rows={3}
                  maxLength={1000}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Informações úteis sobre o local, diferenciais ou serviços oferecidos..."
                  className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            {/* Novos campos opcionais da Fase 3: Contato, Horário, Bairro e Subcategoria */}
            <fieldset className="space-y-4 rounded-2xl border border-line bg-page p-4">
              <legend className="px-1.5 text-xs font-bold text-ink">
                Contato, Horário e Classificação (opcionais)
              </legend>
              <p className="text-[11px] text-ink-muted">
                Todos os campos abaixo são opcionais — deixe em branco para
                salvar como vazio (null).
              </p>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="ponto-bairro"
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Bairro ou Distrito
                  </label>
                  <input
                    id="ponto-bairro"
                    type="text"
                    list="lista-bairros-assis-admin"
                    maxLength={80}
                    value={bairro}
                    onChange={(e) => setBairro(e.target.value)}
                    placeholder="Ex.: Centro, Jardim Progresso, Bragantina"
                    className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                  <datalist id="lista-bairros-assis-admin">
                    {BAIRROS_ASSIS_SUGERIDOS.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label
                    htmlFor="ponto-subcategoria"
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Subcategoria
                  </label>
                  <input
                    id="ponto-subcategoria"
                    type="text"
                    list="lista-subcategorias-admin"
                    maxLength={80}
                    value={subcategoria}
                    onChange={(e) => setSubcategoria(e.target.value)}
                    placeholder="Ex.: Pizzaria, Católica, Colégio Estadual"
                    className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                  <datalist id="lista-subcategorias-admin">
                    {sugestoesSubcategoria.map((sub) => (
                      <option key={sub} value={sub} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label
                    htmlFor="ponto-telefone"
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Telefone
                  </label>
                  <input
                    id="ponto-telefone"
                    type="tel"
                    maxLength={30}
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="(44) 3528-0000"
                    className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ponto-whatsapp"
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    WhatsApp
                  </label>
                  <input
                    id="ponto-whatsapp"
                    type="tel"
                    maxLength={30}
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="(44) 99999-0000"
                    className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ponto-horario"
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Horário de funcionamento
                  </label>
                  <input
                    id="ponto-horario"
                    type="text"
                    maxLength={255}
                    value={horarioFuncionamento}
                    onChange={(e) => setHorarioFuncionamento(e.target.value)}
                    placeholder="Seg a Sex: 08:00–18:00 | Sáb: 08:00–12:00"
                    className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ponto-site-instagram"
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Site ou Instagram
                  </label>
                  <input
                    id="ponto-site-instagram"
                    type="text"
                    maxLength={255}
                    value={siteOuInstagram}
                    onChange={(e) => setSiteOuInstagram(e.target.value)}
                    placeholder="@perfil ou https://site.com.br"
                    className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                </div>
              </div>
            </fieldset>

            {/* Coordenadas + Colar Google Maps + Mini-Mapa */}
            <div className="space-y-3 rounded-2xl border border-line bg-page p-4">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h4 className="text-xs font-bold text-ink">
                    Localização no mapa *
                  </h4>
                  <p className="text-[11px] text-ink-muted">
                    Clique ou arraste o pino no mapa abaixo, ou cole um link do
                    Google Maps
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={linkMapsHelper}
                  onChange={(e) => setLinkMapsHelper(e.target.value)}
                  placeholder="Cole link do Google Maps ou -24.4183, -53.5210"
                  className="flex-1 rounded-xl border border-line bg-surface px-3 py-2 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-xs"
                />
                <button
                  type="button"
                  onClick={aplicarColarMaps}
                  className="btn-sutil shrink-0 rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-accent hover:border-accent"
                >
                  Extrair coordenadas
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="ponto-lat"
                    className="mb-1 block text-[11px] font-semibold text-ink-muted"
                  >
                    Latitude
                  </label>
                  <input
                    id="ponto-lat"
                    type="text"
                    required
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ponto-lng"
                    className="mb-1 block text-[11px] font-semibold text-ink-muted"
                  >
                    Longitude
                  </label>
                  <input
                    id="ponto-lng"
                    type="text"
                    required
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    className="w-full rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <MapaSeletorDinamico
                latitude={latMapa}
                longitude={lngMapa}
                aoSelecionar={(lat, lng) => {
                  setLatitude(String(lat));
                  setLongitude(String(lng));
                }}
              />
            </div>

            {/* Imagem com preview ampliado, drag-and-drop e suporte a Ctrl + V */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (!arrastandoImagem) setArrastandoImagem(true);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setArrastandoImagem(false);
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                setArrastandoImagem(false);
                const arq = e.dataTransfer.files?.[0];
                if (arq) processarArquivoImagem(arq, "arrastar");
              }}
              className={`rounded-2xl border-2 border-dashed p-4 transition-colors sm:p-5 ${
                arrastandoImagem
                  ? "border-accent bg-accent-soft/40"
                  : "border-line bg-page"
              }`}
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                {/* Preview grande 16:10 */}
                <div className="group relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-line bg-subtle lg:w-[420px] xl:w-[460px]">
                  {previewUrl ? (
                    <>
                      <Image
                        src={previewUrl}
                        alt="Prévia da foto do ponto"
                        fill
                        unoptimized={previewUrl.startsWith("blob:")}
                        sizes="(max-width: 1024px) 100vw, 460px"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                      <div className="absolute right-2.5 bottom-2.5 left-2.5 flex items-center justify-between gap-2">
                        {arquivoImagem ? (
                          <span className="max-w-[68%] truncate rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                            {arquivoImagem.name} ·{" "}
                            {formatarTamanhoArquivo(arquivoImagem.size)}
                          </span>
                        ) : (
                          <span className="rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                            Foto atual do ponto
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setImagemAmpliada(true)}
                          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            className="h-3.5 w-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M15 3h6v6" />
                            <path d="M9 21H3v-6" />
                            <path d="m21 3-7 7" />
                            <path d="m3 21 7-7" />
                          </svg>
                          Ampliar
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => inputArquivoRef.current?.click()}
                      className="flex h-full w-full flex-col items-center justify-center gap-2.5 p-6 text-center text-ink-muted transition-colors hover:bg-surface/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                    >
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-surface text-accent shadow-sm">
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className="h-6 w-6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect
                            width="18"
                            height="18"
                            x="3"
                            y="3"
                            rx="2"
                            ry="2"
                          />
                          <circle cx="9" cy="9" r="2" />
                          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                        </svg>
                      </span>
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-ink">
                          Clique para escolher ou solte uma imagem aqui
                        </p>
                        <p className="text-xs text-ink-muted">
                          Ou pressione{" "}
                          <kbd className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink">
                            Ctrl
                          </kbd>{" "}
                          +{" "}
                          <kbd className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink">
                            V
                          </kbd>{" "}
                          em qualquer lugar do formulário
                        </p>
                      </div>
                    </button>
                  )}
                </div>

                {/* Controles e instruções */}
                <div className="flex-1 space-y-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-ink">
                        Foto do ponto {editando ? "(opcional ao editar)" : "*"}
                      </p>
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                        Aceita Ctrl + V
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      Copie uma imagem (print ou navegador) e cole com{" "}
                      <kbd className="rounded border border-line bg-surface px-1 py-0.5 font-mono text-[10px] font-semibold text-ink">
                        Ctrl
                      </kbd>{" "}
                      +{" "}
                      <kbd className="rounded border border-line bg-surface px-1 py-0.5 font-mono text-[10px] font-semibold text-ink">
                        V
                      </kbd>
                      , arraste o arquivo ou selecione do dispositivo. Formatos
                      JPEG, PNG ou WebP (máx. 5 MB), otimizados automaticamente
                      pelo servidor.
                    </p>
                  </div>

                  <input
                    ref={inputArquivoRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={aoEscolherImagem}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => inputArquivoRef.current?.click()}
                      className="btn-sutil inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" x2="12" y1="3" y2="15" />
                      </svg>
                      {previewUrl ? "Trocar imagem" : "Selecionar imagem"}
                    </button>

                    <button
                      type="button"
                      onClick={() => void colarImagemBotao()}
                      className="btn-sutil inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-accent hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
                        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                      </svg>
                      Colar (Ctrl+V)
                    </button>

                    {arquivoImagem && (
                      <button
                        type="button"
                        onClick={limparNovaImagem}
                        className="btn-sutil inline-flex min-h-[40px] items-center rounded-xl border border-[var(--danger)]/40 bg-surface px-3.5 py-2 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        {editando ? "Desfazer troca" : "Remover"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="submit"
                disabled={salvando}
                className="btn-moderno rounded-xl bg-accent px-6 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover disabled:opacity-60"
              >
                {salvando
                  ? "Salvando..."
                  : editando
                    ? "Salvar alterações"
                    : "Cadastrar ponto"}
              </button>
              <button
                type="button"
                onClick={fecharFormulario}
                className="btn-sutil rounded-xl border border-line bg-page px-5 py-2.5 text-sm font-semibold text-ink"
              >
                Cancelar
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Filtros da lista */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar ponto por nome, endereço, bairro, subcategoria ou telefone..."
          className="flex-1 rounded-xl border border-line bg-surface px-4 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
        />
        <select
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
          aria-label="Filtrar pontos por categoria"
          className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base font-medium text-ink focus:border-accent focus:outline-none sm:text-sm"
        >
          <option value="">Todas as categorias</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome} ({c.total_pontos ?? 0})
            </option>
          ))}
        </select>
      </div>

      {/* Listagem responsiva */}
      {pontosFiltrados.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-ink-muted">
          Nenhum ponto encontrado com os filtros atuais.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {pontosFiltrados.map((ponto) => (
            <article
              key={ponto.id}
              className="card-moderno flex gap-4 rounded-2xl border border-line bg-surface p-4"
            >
              <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-subtle sm:h-28 sm:w-36">
                <Image
                  src={urlImagemPonto(ponto.imagem)}
                  alt={ponto.nome}
                  fill
                  sizes="(max-width: 640px) 112px, 144px"
                  className="object-cover"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                      {ponto.categoria_nome}
                    </span>
                    {ponto.subcategoria?.trim() && (
                      <span className="rounded-md border border-line bg-page px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
                        {ponto.subcategoria.trim()}
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-ink-muted">
                    #{ponto.id} · ★ {(Number(ponto.media_nota) || 0).toFixed(1)}
                  </span>
                </div>
                <h3 className="mt-1 truncate text-sm font-bold text-ink">
                  {ponto.nome}
                </h3>
                <p className="truncate text-xs text-ink-muted">
                  {ponto.bairro?.trim()
                    ? `${ponto.endereco} · ${ponto.bairro.trim()}`
                    : ponto.endereco}
                </p>
                {(ponto.telefone ||
                  ponto.whatsapp ||
                  ponto.horario_funcionamento ||
                  ponto.site_ou_instagram) && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {ponto.telefone && (
                      <span className="rounded bg-subtle px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary">
                        Tel
                      </span>
                    )}
                    {ponto.whatsapp && (
                      <span className="rounded bg-success-soft px-1.5 py-0.5 text-[10px] font-semibold text-success">
                        WhatsApp
                      </span>
                    )}
                    {ponto.horario_funcionamento && (
                      <span className="rounded bg-subtle px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary">
                        Horário
                      </span>
                    )}
                    {ponto.site_ou_instagram && (
                      <span className="rounded bg-subtle px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary">
                        Site/IG
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => abrirEdicao(ponto)}
                    className="btn-sutil rounded-lg border border-line bg-page px-3 py-1 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                  >
                    Editar
                  </button>
                  <Link
                    href={`/servicos/${ponto.id}`}
                    target="_blank"
                    className="btn-sutil rounded-lg border border-line bg-page px-3 py-1 text-xs font-semibold text-ink-secondary hover:border-accent hover:text-accent"
                  >
                    Abrir
                  </Link>
                  <button
                    type="button"
                    disabled={excluindoId === ponto.id}
                    onClick={() => void excluirPonto(ponto)}
                    className="btn-sutil ml-auto rounded-lg border border-[var(--danger)]/40 bg-page px-3 py-1 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)] disabled:opacity-50"
                  >
                    {excluindoId === ponto.id ? "Excluindo..." : "Excluir"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal de visualização ampliada da imagem do ponto */}
      {imagemAmpliada && previewUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visualização ampliada da foto do ponto"
          onClick={() => setImagemAmpliada(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
              <p className="truncate text-sm font-bold text-ink">
                {arquivoImagem
                  ? `${arquivoImagem.name} (${formatarTamanhoArquivo(arquivoImagem.size)})`
                  : editando
                    ? `Foto atual — ${editando.nome}`
                    : "Prévia da foto do ponto"}
              </p>
              <button
                type="button"
                onClick={() => setImagemAmpliada(false)}
                aria-label="Fechar visualização ampliada"
                className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-line bg-page px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Fechar (Esc)
              </button>
            </div>
            <div className="relative aspect-[16/10] w-full bg-subtle">
              <Image
                src={previewUrl}
                alt="Prévia ampliada da foto do ponto"
                fill
                unoptimized={previewUrl.startsWith("blob:")}
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
