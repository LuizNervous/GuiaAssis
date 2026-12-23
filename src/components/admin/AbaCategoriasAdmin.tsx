"use client";

import { useState } from "react";
import { IconeCategoria } from "@/components/BadgeCategoria";
import { useToast } from "@/contexts/ToastContext";
import {
  criarCategoriaAdmin,
  editarCategoriaAdmin,
  excluirCategoriaAdmin,
} from "@/lib/adminApi";
import { ApiError } from "@/lib/api";
import type { Categoria } from "@/types";

interface AbaCategoriasAdminProps {
  categorias: Categoria[];
  aoAtualizarDados: () => Promise<void>;
  aoFiltrarPontosPorCategoria: (idCategoria: string) => void;
}

export function AbaCategoriasAdmin({
  categorias,
  aoAtualizarDados,
  aoFiltrarPontosPorCategoria,
}: AbaCategoriasAdminProps) {
  const { mostrarAlerta } = useToast();
  const [novoNome, setNovoNome] = useState("");
  const [criando, setCriando] = useState(false);

  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nomeEdicao, setNomeEdicao] = useState("");
  const [salvandoId, setSalvandoId] = useState<number | null>(null);

  async function criarCategoria(e: React.FormEvent) {
    e.preventDefault();
    const limpo = novoNome.trim().replace(/\s+/g, " ");
    if (limpo.length < 2 || limpo.length > 50) {
      mostrarAlerta(
        "O nome da categoria deve ter entre 2 e 50 caracteres.",
        "erro",
      );
      return;
    }

    setCriando(true);
    try {
      const resp = await criarCategoriaAdmin(limpo);
      setNovoNome("");
      mostrarAlerta(resp.mensagem || "Categoria criada!", "sucesso", 2800);
      await aoAtualizarDados();
    } catch (erro) {
      mostrarAlerta(
        erro instanceof ApiError ? erro.message : "Erro ao criar categoria.",
        "erro",
        4500,
      );
    } finally {
      setCriando(false);
    }
  }

  async function salvarEdicao(id: number) {
    const limpo = nomeEdicao.trim().replace(/\s+/g, " ");
    if (limpo.length < 2 || limpo.length > 50) {
      mostrarAlerta("O nome deve ter entre 2 e 50 caracteres.", "erro");
      return;
    }

    setSalvandoId(id);
    try {
      const resp = await editarCategoriaAdmin(id, limpo);
      setEditandoId(null);
      mostrarAlerta(resp.mensagem || "Categoria atualizada!", "sucesso", 2800);
      await aoAtualizarDados();
    } catch (erro) {
      mostrarAlerta(
        erro instanceof ApiError ? erro.message : "Erro ao editar categoria.",
        "erro",
        4500,
      );
    } finally {
      setSalvandoId(null);
    }
  }

  async function excluirCategoria(cat: Categoria) {
    if (!window.confirm(`Excluir a categoria "${cat.nome}"?`)) return;

    setSalvandoId(cat.id);
    try {
      const resp = await excluirCategoriaAdmin(cat.id);
      mostrarAlerta(resp.mensagem || "Categoria excluída!", "sucesso", 2800);
      await aoAtualizarDados();
    } catch (erro) {
      mostrarAlerta(
        erro instanceof ApiError ? erro.message : "Erro ao excluir categoria.",
        "erro",
        5000,
      );
    } finally {
      setSalvandoId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-ink">
          Categorias ({categorias.length})
        </h2>
        <p className="text-xs text-ink-muted">
          Organize os segmentos do mapa e do guia de serviços
        </p>
      </div>

      {/* Formulário rápido de criação */}
      <form
        onSubmit={criarCategoria}
        className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 sm:flex-row"
      >
        <label htmlFor="nova-categoria" className="sr-only">
          Nome da nova categoria
        </label>
        <input
          id="nova-categoria"
          type="text"
          maxLength={50}
          value={novoNome}
          onChange={(e) => setNovoNome(e.target.value)}
          placeholder="Nome da nova categoria (ex.: Esporte e Lazer)"
          className="flex-1 rounded-xl border border-line bg-page px-4 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
        />
        <button
          type="submit"
          disabled={criando}
          className="btn-moderno min-h-[42px] shrink-0 rounded-xl bg-accent px-5 py-2.5 text-xs font-semibold text-accent-contrast hover:bg-accent-hover disabled:opacity-60"
        >
          {criando ? "Criando..." : "+ Criar categoria"}
        </button>
      </form>

      {/* Lista de categorias */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {categorias.map((cat) => {
          const total = Number(cat.total_pontos || 0);
          const emEdicao = editandoId === cat.id;

          return (
            <article
              key={cat.id}
              className="card-moderno flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-4"
            >
              {emEdicao ? (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    maxLength={50}
                    value={nomeEdicao}
                    onChange={(e) => setNomeEdicao(e.target.value)}
                    className="flex-1 rounded-xl border border-accent bg-page px-3 py-2 text-sm text-ink focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={salvandoId === cat.id}
                      onClick={() => void salvarEdicao(cat.id)}
                      className="rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-accent-contrast"
                    >
                      Salvar
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditandoId(null)}
                      className="rounded-xl border border-line bg-page px-3 py-2 text-xs font-semibold text-ink"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <IconeCategoria categoria={cat.nome} tamanho="lg" />
                      <div>
                        <h3 className="text-base font-bold text-ink">
                          {cat.nome}
                        </h3>
                        <p className="text-xs text-ink-muted">
                          ID #{cat.id} ·{" "}
                          <button
                            type="button"
                            onClick={() =>
                              aoFiltrarPontosPorCategoria(String(cat.id))
                            }
                            className="font-semibold text-accent hover:underline"
                          >
                            {total} {total === 1 ? "ponto" : "pontos"}
                          </button>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditandoId(cat.id);
                        setNomeEdicao(cat.nome);
                      }}
                      className="btn-sutil rounded-lg border border-line bg-page px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                    >
                      Renomear
                    </button>

                    <button
                      type="button"
                      disabled={total > 0 || salvandoId === cat.id}
                      title={
                        total > 0
                          ? "Mova ou exclua os pontos vinculados antes de remover esta categoria"
                          : "Excluir categoria"
                      }
                      onClick={() => void excluirCategoria(cat)}
                      className="btn-sutil ml-auto rounded-lg border border-[var(--danger)]/40 bg-page px-3 py-1.5 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      {total > 0 ? "Em uso" : "Excluir"}
                    </button>
                  </div>
                </>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
