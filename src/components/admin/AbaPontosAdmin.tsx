"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useToast } from "@/contexts/ToastContext";
import {
  criarPontoAdmin,
  editarPontoAdmin,
  excluirPontoAdmin,
} from "@/lib/adminApi";
import { ApiError } from "@/lib/api";
import { urlImagemPonto } from "@/lib/imagens";
import type { Categoria, Ponto } from "@/types";

const MapaSeletorDinamico = dynamic(
  () =>
    import("./MapaSeletorCoordenadas").then(
      (mod) => mod.MapaSeletorCoordenadas,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="skeleton-shimmer h-56 w-full rounded-xl border border-line" />
    ),
  },
);

const IMG_MAX_BYTES = 5 * 1024 * 1024;
const IMG_TIPOS = new Set(["image/jpeg", "image/png", "image/webp"]);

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
  aoAtualizarDados: () => Promise<void>;
}

export function AbaPontosAdmin({
  pontos,
  categorias,
  filtroCategoriaInicial = "",
  aoAtualizarDados,
}: AbaPontosAdminProps) {
  const { mostrarAlerta } = useToast();

  const [busca, setBusca] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState(
    filtroCategoriaInicial,
  );
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando] = useState<Ponto | null>(null);

  // Campos do formulário
  const [nome, setNome] = useState("");
  const [endereco, setEndereco] = useState("");
  const [idCategoria, setIdCategoria] = useState("");
  const [descricao, setDescricao] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [linkMapsHelper, setLinkMapsHelper] = useState("");
  const [arquivoImagem, setArquivoImagem] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [excluindoId, setExcluindoId] = useState<number | null>(null);

  const inputArquivoRef = useRef<HTMLInputElement | null>(null);

  const [filtroInicialAnterior, setFiltroInicialAnterior] = useState(
    filtroCategoriaInicial,
  );
  if (filtroCategoriaInicial !== filtroInicialAnterior) {
    setFiltroInicialAnterior(filtroCategoriaInicial);
    setFiltroCategoria(filtroCategoriaInicial);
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
        `${p.nome} ${p.endereco} ${p.categoria_nome} ${p.descricao || ""}`,
      ).includes(termo);
    });
  }, [busca, filtroCategoria, pontos]);

  function abrirNovoPonto() {
    setEditando(null);
    setNome("");
    setEndereco("");
    setIdCategoria(categorias[0] ? String(categorias[0].id) : "");
    setDescricao("");
    setLatitude("-24.418300");
    setLongitude("-53.521000");
    setLinkMapsHelper("");
    setArquivoImagem(null);
    setPreviewUrl(null);
    setMostrarForm(true);
  }

  function abrirEdicao(ponto: Ponto) {
    setEditando(ponto);
    setNome(ponto.nome);
    setEndereco(ponto.endereco);
    setIdCategoria(String(ponto.id_categoria));
    setDescricao(ponto.descricao || "");
    setLatitude(String(ponto.latitude));
    setLongitude(String(ponto.longitude));
    setLinkMapsHelper("");
    setArquivoImagem(null);
    setPreviewUrl(urlImagemPonto(ponto.imagem));
    setMostrarForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function fecharFormulario() {
    setMostrarForm(false);
    setEditando(null);
    setArquivoImagem(null);
    setPreviewUrl(null);
  }

  function aoEscolherImagem(e: React.ChangeEvent<HTMLInputElement>) {
    const arq = e.target.files?.[0];
    if (!arq) return;
    if (!IMG_TIPOS.has(arq.type)) {
      mostrarAlerta("Envie uma imagem JPEG, PNG ou WebP.", "erro");
      e.target.value = "";
      return;
    }
    if (arq.size > IMG_MAX_BYTES) {
      mostrarAlerta("A imagem é grande demais (máximo 5 MB).", "erro");
      e.target.value = "";
      return;
    }
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setArquivoImagem(arq);
    setPreviewUrl(URL.createObjectURL(arq));
  }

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

        <button
          type="button"
          onClick={mostrarForm ? fecharFormulario : abrirNovoPonto}
          className="btn-moderno inline-flex min-h-[42px] items-center justify-center rounded-xl bg-accent px-5 py-2.5 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
        >
          {mostrarForm ? "Fechar formulário" : "+ Novo ponto"}
        </button>
      </div>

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
                  placeholder="Informações úteis sobre o local, horários ou diferenciais..."
                  className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
                />
              </div>
            </div>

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

            {/* Imagem com preview */}
            <div className="flex flex-col gap-4 rounded-2xl border border-line bg-page p-4 sm:flex-row sm:items-center">
              <div className="relative h-28 w-44 shrink-0 overflow-hidden rounded-xl border border-line bg-subtle">
                {previewUrl ? (
                  <Image
                    src={previewUrl}
                    alt="Prévia da foto do ponto"
                    fill
                    unoptimized={previewUrl.startsWith("blob:")}
                    sizes="176px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-ink-muted">
                    Sem imagem
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-ink">
                  Foto do ponto {editando ? "(opcional ao editar)" : "*"}
                </p>
                <p className="text-[11px] text-ink-muted">
                  JPEG, PNG ou WebP (máx. 5 MB). O servidor otimiza e remove
                  metadados automaticamente com Sharp antes de enviar ao
                  ImageKit.
                </p>
                <input
                  ref={inputArquivoRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={aoEscolherImagem}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => inputArquivoRef.current?.click()}
                  className="btn-sutil rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                >
                  {arquivoImagem
                    ? `Arquivo: ${arquivoImagem.name}`
                    : "Selecionar imagem"}
                </button>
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
          placeholder="Buscar ponto por nome, endereço ou descrição..."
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
              className="card-moderno flex gap-3.5 rounded-2xl border border-line bg-surface p-4"
            >
              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-subtle">
                <Image
                  src={urlImagemPonto(ponto.imagem)}
                  alt={ponto.nome}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                    {ponto.categoria_nome}
                  </span>
                  <span className="text-xs font-semibold text-ink-muted">
                    #{ponto.id} · ★ {(Number(ponto.media_nota) || 0).toFixed(1)}
                  </span>
                </div>
                <h3 className="mt-1 truncate text-sm font-bold text-ink">
                  {ponto.nome}
                </h3>
                <p className="truncate text-xs text-ink-muted">
                  {ponto.endereco}
                </p>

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
    </div>
  );
}
