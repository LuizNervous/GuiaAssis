"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/contexts/ToastContext";
import {
  excluirAvaliacaoAdmin,
  listarAvaliacoesAdmin,
  type AvaliacaoAdmin,
} from "@/lib/adminApi";
import { ApiError } from "@/lib/api";
import type { Categoria } from "@/types";

interface AbaAvaliacoesAdminProps {
  token: string;
  categorias: Categoria[];
  aoAlterarDados: () => Promise<void>;
}

export function AbaAvaliacoesAdmin({
  token,
  categorias,
  aoAlterarDados,
}: AbaAvaliacoesAdminProps) {
  const { mostrarAlerta } = useToast();

  const [avaliacoes, setAvaliacoes] = useState<AvaliacaoAdmin[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [carregando, setCarregando] = useState(true);

  const [busca, setBusca] = useState("");
  const [nota, setNota] = useState("");
  const [idCategoria, setIdCategoria] = useState("");
  const [excluindoId, setExcluindoId] = useState<number | null>(null);

  const carregarAvaliacoes = useCallback(async () => {
    setCarregando(true);
    try {
      const resp = await listarAvaliacoesAdmin(token, {
        busca: busca.trim(),
        nota,
        id_categoria: idCategoria,
        pagina,
        limite: 10,
      });
      setAvaliacoes(resp.itens);
      setTotal(resp.total);
      setTotalPaginas(resp.totalPaginas);
    } catch (erro) {
      mostrarAlerta(
        erro instanceof ApiError
          ? erro.message
          : "Erro ao carregar avaliações.",
        "erro",
      );
    } finally {
      setCarregando(false);
    }
  }, [busca, idCategoria, mostrarAlerta, nota, pagina, token]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void carregarAvaliacoes();
    }, 220);
    return () => window.clearTimeout(timer);
  }, [carregarAvaliacoes]);

  async function removerAvaliacao(av: AvaliacaoAdmin) {
    if (
      !window.confirm(
        `Excluir a avaliação (${av.nota}★) de ${av.usuario_nome} em "${av.ponto_nome}"?`,
      )
    ) {
      return;
    }

    setExcluindoId(av.id);
    try {
      const resp = await excluirAvaliacaoAdmin(token, av.id);
      mostrarAlerta(resp.mensagem || "Avaliação removida.", "sucesso", 2800);
      await Promise.all([carregarAvaliacoes(), aoAlterarDados()]);
    } catch (erro) {
      mostrarAlerta(
        erro instanceof ApiError ? erro.message : "Erro ao remover avaliação.",
        "erro",
      );
    } finally {
      setExcluindoId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-ink">
          Moderação de Avaliações ({total})
        </h2>
        <p className="text-xs text-ink-muted">
          Monitore notas e tags publicadas pela comunidade e remova abusos
        </p>
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input
          type="search"
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value);
            setPagina(1);
          }}
          placeholder="Buscar por local, autor, e-mail ou tag..."
          className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
        />

        <select
          value={nota}
          onChange={(e) => {
            setNota(e.target.value);
            setPagina(1);
          }}
          aria-label="Filtrar por nota"
          className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
        >
          <option value="">Todas as notas</option>
          <option value="5">5 estrelas</option>
          <option value="4">4 estrelas</option>
          <option value="3">3 estrelas</option>
          <option value="2">2 estrelas</option>
          <option value="1">1 estrela</option>
        </select>

        <select
          value={idCategoria}
          onChange={(e) => {
            setIdCategoria(e.target.value);
            setPagina(1);
          }}
          aria-label="Filtrar por categoria"
          className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
        >
          <option value="">Todas as categorias</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
      </div>

      {/* Lista */}
      {carregando ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="skeleton-shimmer h-24 rounded-2xl border border-line"
            />
          ))}
        </div>
      ) : avaliacoes.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-ink-muted">
          Nenhuma avaliação encontrada com esses filtros.
        </div>
      ) : (
        <div className="space-y-3">
          {avaliacoes.map((av) => {
            const tags = av.tags
              ? av.tags
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)
              : [];

            return (
              <article
                key={av.id}
                className="card-moderno flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                      {av.categoria_nome}
                    </span>
                    <Link
                      href={`/servicos/${av.id_ponto}`}
                      target="_blank"
                      className="text-sm font-bold text-ink hover:text-accent hover:underline"
                    >
                      {av.ponto_nome}
                    </Link>
                    <span className="text-sm text-amber-500">
                      {"★".repeat(av.nota)}
                      <span className="text-line-strong">
                        {"☆".repeat(Math.max(0, 5 - av.nota))}
                      </span>
                    </span>
                  </div>

                  <p className="text-xs text-ink-muted">
                    Por <strong className="text-ink">{av.usuario_nome}</strong>{" "}
                    ({av.usuario_email})
                    {av.usuario_bloqueado && (
                      <span className="ml-2 rounded-full bg-[var(--danger-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--danger)]">
                        Autor bloqueado
                      </span>
                    )}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {tags.length > 0 ? (
                      tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-subtle px-2 py-0.5 text-[11px] font-medium text-ink-secondary"
                        >
                          {tag}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-ink-muted">
                        Sem tags
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={excluindoId === av.id}
                  onClick={() => void removerAvaliacao(av)}
                  className="btn-sutil shrink-0 self-start rounded-xl border border-[var(--danger)]/50 bg-page px-3.5 py-2 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)] disabled:opacity-50 sm:self-center"
                >
                  {excluindoId === av.id ? "Excluindo..." : "Excluir avaliação"}
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* Paginação */}
      {totalPaginas > 1 && (
        <div className="flex items-center justify-between pt-2 text-xs">
          <button
            type="button"
            disabled={pagina <= 1}
            onClick={() => setPagina((p) => Math.max(1, p - 1))}
            className="btn-sutil rounded-xl border border-line bg-surface px-4 py-2 font-semibold text-ink disabled:opacity-45"
          >
            Anterior
          </button>
          <span className="font-medium text-ink-muted">
            Página {pagina} de {totalPaginas}
          </span>
          <button
            type="button"
            disabled={pagina >= totalPaginas}
            onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
            className="btn-sutil rounded-xl border border-line bg-surface px-4 py-2 font-semibold text-ink disabled:opacity-45"
          >
            Próxima
          </button>
        </div>
      )}
    </div>
  );
}
