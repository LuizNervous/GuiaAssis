"use client";

import { useMemo, useRef, useState } from "react";
import { useToast } from "@/contexts/ToastContext";
import { criarCategoriaAdmin, criarPontoAdmin } from "@/lib/adminApi";
import { ApiError } from "@/lib/api";
import {
  normalizarTexto,
  parsearArquivoImportacao,
  prepararLoteImportacao,
  type ItemImportacaoPreparado,
} from "@/lib/importacaoPontos";
import type { Categoria, Ponto } from "@/types";

interface ImportadorLotePontosProps {
  pontosExistentes: Ponto[];
  categoriasExistentes: Categoria[];
  aoConcluirImportacao: () => Promise<void>;
  aoFechar: () => void;
}

export function ImportadorLotePontos({
  pontosExistentes,
  categoriasExistentes,
  aoConcluirImportacao,
  aoFechar,
}: ImportadorLotePontosProps) {
  const { mostrarAlerta } = useToast();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [nomeArquivo, setNomeArquivo] = useState("");
  const [itens, setItens] = useState<ItemImportacaoPreparado[]>([]);
  const [criarCategoriasAusentes, setCriarCategoriasAusentes] = useState(true);
  const [importando, setImportando] = useState(false);
  const [progresso, setProgresso] = useState({ atual: 0, total: 0 });
  const [relatorio, setRelatorio] = useState<{
    criados: number;
    falhas: { nome: string; motivo: string }[];
  } | null>(null);

  const resumo = useMemo(() => {
    let selecionados = 0;
    let duplicatas = 0;
    let comErro = 0;
    const categoriasFaltantesSet = new Set<string>();

    for (const item of itens) {
      if (item.duplicataDe) duplicatas += 1;
      if (item.erros.length > 0) comErro += 1;
      if (item.selecionado) {
        selecionados += 1;
        if (!item.idCategoriaMapeada && item.categoriaNomeOriginal) {
          categoriasFaltantesSet.add(item.categoriaNomeOriginal);
        }
      }
    }

    return {
      selecionados,
      duplicatas,
      comErro,
      categoriasFaltantes: Array.from(categoriasFaltantesSet),
    };
  }, [itens]);

  async function aoEscolherArquivo(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;

    try {
      const conteudo = await arquivo.text();
      const brutos = parsearArquivoImportacao(conteudo);
      if (brutos.length === 0) {
        mostrarAlerta("O arquivo selecionado não contém pontos.", "erro");
        return;
      }

      const preparados = prepararLoteImportacao(
        brutos,
        pontosExistentes,
        categoriasExistentes,
      );
      setNomeArquivo(arquivo.name);
      setItens(preparados);
      setRelatorio(null);
      mostrarAlerta(
        `${preparados.length} pontos carregados para revisão.`,
        "sucesso",
        3000,
      );
    } catch (erro) {
      const msg =
        erro instanceof Error
          ? erro.message
          : "Não foi possível ler o arquivo. Use JSON ou CSV válido.";
      mostrarAlerta(msg, "erro", 5000);
    } finally {
      e.target.value = "";
    }
  }

  function alternarSelecao(chave: string) {
    setItens((atual) =>
      atual.map((item) =>
        item.chaveInterna === chave
          ? { ...item, selecionado: !item.selecionado }
          : item,
      ),
    );
  }

  function alterarCategoriaItem(chave: string, valor: string) {
    const id = valor ? Number(valor) : null;
    setItens((atual) =>
      atual.map((item) =>
        item.chaveInterna === chave
          ? { ...item, idCategoriaMapeada: id }
          : item,
      ),
    );
  }

  function selecionarTodosValidos(marcar: boolean) {
    setItens((atual) =>
      atual.map((item) =>
        item.erros.length === 0 && !item.duplicataDe
          ? { ...item, selecionado: marcar }
          : item,
      ),
    );
  }

  async function executarImportacao() {
    const alvo = itens.filter(
      (i) => i.selecionado && i.erros.length === 0,
    );
    if (alvo.length === 0) {
      mostrarAlerta("Selecione ao menos um ponto válido para importar.", "info");
      return;
    }

    const semCategoria = alvo.filter(
      (i) =>
        !i.idCategoriaMapeada &&
        (!criarCategoriasAusentes || !i.categoriaNomeOriginal),
    );
    if (semCategoria.length > 0) {
      mostrarAlerta(
        `${semCategoria.length} ponto(s) selecionado(s) ainda estão sem categoria definida.`,
        "erro",
        4500,
      );
      return;
    }

    setImportando(true);
    setRelatorio(null);
    setProgresso({ atual: 0, total: alvo.length });

    const falhas: { nome: string; motivo: string }[] = [];
    let criados = 0;

    try {
      // Carrega o placeholder local como imagem provisória (obrigatória na API)
      const respImg = await fetch("/imagens/placeholder.png");
      if (!respImg.ok) {
        throw new Error("Não foi possível carregar a imagem padrão provisória.");
      }
      const blobPlaceholder = await respImg.blob();

      // Mapa de categorias atual + criação automática de novas categorias se ativado
      const mapaCat = new Map<string, number>();
      for (const c of categoriasExistentes) {
        mapaCat.set(normalizarTexto(c.nome), c.id);
      }

      if (criarCategoriasAusentes) {
        const faltantes = Array.from(
          new Set(
            alvo
              .filter((i) => !i.idCategoriaMapeada && i.categoriaNomeOriginal)
              .map((i) => i.categoriaNomeOriginal),
          ),
        );

        for (const nomeCat of faltantes) {
          const chave = normalizarTexto(nomeCat);
          if (mapaCat.has(chave)) continue;
          try {
            const criada = await criarCategoriaAdmin(nomeCat);
            mapaCat.set(chave, criada.id);
          } catch (erro) {
            const motivo =
              erro instanceof ApiError
                ? erro.message
                : "Erro ao criar categoria";
            falhas.push({ nome: `Categoria: ${nomeCat}`, motivo });
          }
        }
      }

      for (let i = 0; i < alvo.length; i += 1) {
        const item = alvo[i];
        setProgresso({ atual: i + 1, total: alvo.length });

        const idCategoriaFinal =
          item.idCategoriaMapeada ??
          mapaCat.get(normalizarTexto(item.categoriaNomeOriginal)) ??
          null;

        if (!idCategoriaFinal) {
          falhas.push({
            nome: item.nome,
            motivo: "Categoria não encontrada ou não criada.",
          });
          continue;
        }

        const formData = new FormData();
        formData.append("nome", item.nome);
        formData.append("endereco", item.endereco);
        formData.append("descricao", item.descricao);
        formData.append("id_categoria", String(idCategoriaFinal));
        formData.append("latitude", String(item.latitude));
        formData.append("longitude", String(item.longitude));
        if (item.telefone) formData.append("telefone", item.telefone);
        if (item.whatsapp) formData.append("whatsapp", item.whatsapp);
        if (item.horarioFuncionamento) {
          formData.append("horario_funcionamento", item.horarioFuncionamento);
        }
        if (item.siteOuInstagram) {
          formData.append("site_ou_instagram", item.siteOuInstagram);
        }
        if (item.bairro) formData.append("bairro", item.bairro);
        if (item.subcategoria) {
          formData.append("subcategoria", item.subcategoria);
        }
        formData.append(
          "imagem",
          new File([blobPlaceholder], "placeholder.png", {
            type: blobPlaceholder.type || "image/png",
          }),
        );

        try {
          await criarPontoAdmin(formData);
          criados += 1;
        } catch (erro) {
          const motivo =
            erro instanceof ApiError
              ? erro.message
              : "Falha ao salvar ponto na API.";
          falhas.push({ nome: item.nome, motivo });
        }
      }

      setRelatorio({ criados, falhas });
      if (criados > 0) {
        mostrarAlerta(
          `${criados} ponto(s) importado(s) com sucesso!`,
          "sucesso",
          4000,
        );
        await aoConcluirImportacao();
      } else {
        mostrarAlerta("Nenhum ponto foi importado. Verifique os erros.", "erro");
      }
    } catch (erro) {
      const msg =
        erro instanceof Error
          ? erro.message
          : "Erro inesperado durante a importação em lote.";
      mostrarAlerta(msg, "erro", 5000);
    } finally {
      setImportando(false);
    }
  }

  return (
    <section
      aria-labelledby="titulo-importador-lote"
      className="anim-card-in space-y-5 rounded-2xl border border-accent/45 bg-surface p-6"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-line pb-4 sm:flex-row sm:items-start">
        <div>
          <h3 id="titulo-importador-lote" className="text-lg font-bold text-ink">
            Importar pontos em lote (JSON ou CSV)
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
            Carregue o arquivo de revisão (ou qualquer lista com{" "}
            <code>nome</code>, <code>categoria</code>, <code>endereco</code>,{" "}
            <code>latitude</code> e <code>longitude</code>, além dos opcionais{" "}
            <code>telefone</code>, <code>whatsapp</code>,{" "}
            <code>horario_funcionamento</code>, <code>site_ou_instagram</code>,{" "}
            <code>bairro</code> e <code>subcategoria</code>). Duplicatas com o
            catálogo atual são desmarcadas automaticamente e novos itens usam a
            imagem provisória até vocês subirem fotos reais.
          </p>
        </div>
        <button
          type="button"
          onClick={aoFechar}
          disabled={importando}
          className="btn-sutil shrink-0 rounded-xl border border-line bg-page px-3.5 py-2 text-xs font-semibold text-ink hover:border-accent disabled:opacity-50"
        >
          Fechar
        </button>
      </div>

      {/* Upload */}
      <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-dashed border-line-strong bg-page p-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-ink">
            {nomeArquivo
              ? `Arquivo carregado: ${nomeArquivo}`
              : "Selecione um arquivo .json ou .csv"}
          </p>
          <p className="text-xs text-ink-muted">
            Use o arquivo <code>dados/fase2-novos-pontos-revisao.json</code> ou{" "}
            <code>.csv</code> gerado no repositório.
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".json,.csv,application/json,text/csv"
          onChange={(e) => void aoEscolherArquivo(e)}
          className="hidden"
        />
        <button
          type="button"
          disabled={importando}
          onClick={() => inputRef.current?.click()}
          className="btn-moderno shrink-0 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-accent-contrast hover:bg-accent-hover disabled:opacity-50"
        >
          Escolher arquivo JSON / CSV
        </button>
      </div>

      {/* Pré-visualização e revisão */}
      {itens.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-page px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold text-ink">
                {resumo.selecionados} selecionado(s)
              </span>
              <span className="text-ink-muted">
                {resumo.duplicatas} duplicata(s) detectada(s)
              </span>
              {resumo.comErro > 0 && (
                <span className="font-semibold text-danger">
                  {resumo.comErro} com erro
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={importando}
                onClick={() => selecionarTodosValidos(true)}
                className="font-semibold text-accent hover:underline"
              >
                Marcar válidos
              </button>
              <span aria-hidden="true" className="text-ink-muted">
                ·
              </span>
              <button
                type="button"
                disabled={importando}
                onClick={() => selecionarTodosValidos(false)}
                className="font-semibold text-ink-secondary hover:underline"
              >
                Desmarcar todos
              </button>
            </div>
          </div>

          {resumo.categoriasFaltantes.length > 0 && (
            <label className="flex items-start gap-2.5 rounded-xl border border-line bg-accent-soft/45 p-3.5 text-xs text-ink">
              <input
                type="checkbox"
                checked={criarCategoriasAusentes}
                disabled={importando}
                onChange={(e) => setCriarCategoriasAusentes(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
              />
              <span>
                <strong className="font-semibold">
                  Criar automaticamente {resumo.categoriasFaltantes.length}{" "}
                  nova(s) categoria(s) antes de importar:
                </strong>{" "}
                {resumo.categoriasFaltantes.join(", ")}.
              </span>
            </label>
          )}

          <div className="max-h-96 overflow-auto rounded-xl border border-line">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 z-10 border-b border-line bg-subtle text-ink-muted">
                <tr>
                  <th scope="col" className="px-3 py-2.5">
                    Importar
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Local e endereço
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Categoria
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Status / Coordenadas
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line bg-surface">
                {itens.map((item) => (
                  <tr
                    key={item.chaveInterna}
                    className={
                      item.erros.length > 0 || item.duplicataDe
                        ? "bg-page/70 opacity-75"
                        : "hover:bg-subtle/40"
                    }
                  >
                    <td className="px-3 py-2.5 align-top">
                      <input
                        type="checkbox"
                        checked={item.selecionado}
                        disabled={importando || item.erros.length > 0}
                        onChange={() => alternarSelecao(item.chaveInterna)}
                        aria-label={`Selecionar ${item.nome}`}
                        className="mt-1 h-4 w-4 accent-[var(--accent)]"
                      />
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      <p className="font-semibold text-ink">{item.nome}</p>
                      <p className="mt-0.5 text-ink-muted">
                        {item.bairro
                          ? `${item.endereco} · ${item.bairro}`
                          : item.endereco}
                      </p>
                      {(item.subcategoria ||
                        item.telefone ||
                        item.whatsapp ||
                        item.horarioFuncionamento ||
                        item.siteOuInstagram) && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {item.subcategoria && (
                            <span className="rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                              {item.subcategoria}
                            </span>
                          )}
                          {item.telefone && (
                            <span className="rounded bg-subtle px-1.5 py-0.5 text-[10px] text-ink-secondary">
                              Tel: {item.telefone}
                            </span>
                          )}
                          {item.whatsapp && (
                            <span className="rounded bg-success-soft px-1.5 py-0.5 text-[10px] font-semibold text-success">
                              Zap: {item.whatsapp}
                            </span>
                          )}
                          {item.horarioFuncionamento && (
                            <span className="rounded bg-subtle px-1.5 py-0.5 text-[10px] text-ink-secondary">
                              Horário
                            </span>
                          )}
                          {item.siteOuInstagram && (
                            <span className="rounded bg-subtle px-1.5 py-0.5 text-[10px] text-ink-secondary">
                              Site/IG
                            </span>
                          )}
                        </div>
                      )}
                      {item.fonte && (
                        <p className="mt-0.5 text-[11px] text-ink-muted">
                          Fonte: {item.fonte}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      <select
                        value={item.idCategoriaMapeada ?? ""}
                        disabled={importando}
                        onChange={(e) =>
                          alterarCategoriaItem(
                            item.chaveInterna,
                            e.target.value,
                          )
                        }
                        aria-label={`Categoria de ${item.nome}`}
                        className="w-44 rounded-lg border border-line bg-page px-2 py-1.5 text-xs text-ink"
                      >
                        <option value="">
                          {item.categoriaNomeOriginal
                            ? `Nova: ${item.categoriaNomeOriginal}`
                            : "Selecione..."}
                        </option>
                        {categoriasExistentes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nome}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      {item.erros.length > 0 ? (
                        <span className="font-semibold text-danger">
                          {item.erros.join("; ")}
                        </span>
                      ) : item.duplicataDe ? (
                        <span className="font-semibold text-danger">
                          Possível duplicata: {item.duplicataDe}
                        </span>
                      ) : (
                        <div className="space-y-0.5">
                          <span className="block font-mono text-[11px] text-ink-secondary">
                            {item.latitude}, {item.longitude}
                          </span>
                          {item.precisaoCoordenada &&
                            item.precisaoCoordenada !== "exata_osm" && (
                              <span className="inline-block rounded bg-subtle px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                                Conferir pino no mapa
                              </span>
                            )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {importando && (
            <div
              role="status"
              aria-live="polite"
              className="space-y-2 rounded-xl border border-line bg-page p-4"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-ink">
                <span>Importando pontos para o catálogo...</span>
                <span>
                  {progresso.atual} / {progresso.total}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-subtle">
                <div
                  className="h-full bg-accent transition-all duration-200"
                  style={{
                    width: `${progresso.total > 0 ? Math.round((progresso.atual / progresso.total) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>
          )}

          {relatorio && (
            <div className="rounded-xl border border-line bg-page p-4 text-xs">
              <p className="font-bold text-ink">
                Resultado da importação: {relatorio.criados} criado(s),{" "}
                {relatorio.falhas.length} falha(s).
              </p>
              {relatorio.falhas.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-danger">
                  {relatorio.falhas.map((f, idx) => (
                    <li key={`${f.nome}-${idx}`}>
                      <strong>{f.nome}:</strong> {f.motivo}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={importando || resumo.selecionados === 0}
              onClick={() => void executarImportacao()}
              className="btn-moderno inline-flex min-h-[42px] items-center justify-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover disabled:opacity-50"
            >
              {importando
                ? `Importando (${progresso.atual}/${progresso.total})...`
                : `Importar ${resumo.selecionados} ponto(s) selecionado(s)`}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
