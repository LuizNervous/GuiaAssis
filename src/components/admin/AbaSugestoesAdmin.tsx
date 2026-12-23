"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/contexts/ToastContext";
import {
  atualizarStatusSugestaoAdmin,
  excluirSugestaoAdmin,
  listarSugestoesAdmin,
} from "@/lib/adminApi";
import { ApiError } from "@/lib/api";
import { EMAIL_COLABORACAO } from "@/lib/pontoUtils";
import type {
  StatusSugestaoPonto,
  SugestaoPonto,
  TipoSugestaoPonto,
} from "@/types";

interface AbaSugestoesAdminProps {
  aoAlterarDados: () => Promise<void>;
  aoAbrirEdicaoPonto: (idPonto: number) => void;
}

const ROTULO_STATUS: Record<
  StatusSugestaoPonto,
  { texto: string; classe: string }
> = {
  pendente: {
    texto: "Pendente",
    classe: "bg-accent-soft text-accent border border-accent/35",
  },
  aprovada: {
    texto: "Aprovada",
    classe: "bg-success-soft text-success border border-success/35",
  },
  rejeitada: {
    texto: "Rejeitada",
    classe: "bg-danger-soft text-danger border border-danger/35",
  },
};

function formatarDataHora(iso?: string | null): string {
  if (!iso) return "";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AbaSugestoesAdmin({
  aoAlterarDados,
  aoAbrirEdicaoPonto,
}: AbaSugestoesAdminProps) {
  const { mostrarAlerta } = useToast();

  const [busca, setBusca] = useState("");
  const [statusFiltro, setStatusFiltro] = useState<
    StatusSugestaoPonto | "todas"
  >("pendente");
  const [tipoFiltro, setTipoFiltro] = useState<TipoSugestaoPonto | "todos">(
    "todos",
  );
  const [pagina, setPagina] = useState(1);

  const [itens, setItens] = useState<SugestaoPonto[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [apiNaoDisponivel, setApiNaoDisponivel] = useState(false);
  const [processandoId, setProcessandoId] = useState<number | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setApiNaoDisponivel(false);
    try {
      const resp = await listarSugestoesAdmin({
        busca: busca.trim() || undefined,
        status: statusFiltro,
        tipo: tipoFiltro,
        pagina,
        limite: 10,
      });
      setItens(resp.itens || []);
      setTotal(resp.total || 0);
      setTotalPaginas(Math.max(1, resp.totalPaginas || 1));
    } catch (erro) {
      if (
        erro instanceof ApiError &&
        (erro.status === 404 || erro.status === 405 || erro.status === 501)
      ) {
        setApiNaoDisponivel(true);
        setItens([]);
        setTotal(0);
      } else {
        const msg =
          erro instanceof ApiError
            ? erro.message
            : "Não foi possível carregar as sugestões da comunidade.";
        mostrarAlerta(msg, "erro", 4500);
      }
    } finally {
      setCarregando(false);
    }
  }, [busca, mostrarAlerta, pagina, statusFiltro, tipoFiltro]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void carregar();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [carregar]);

  async function alterarStatus(
    sugestao: SugestaoPonto,
    novoStatus: StatusSugestaoPonto,
  ) {
    let observacaoAdmin: string | null = null;
    if (novoStatus === "rejeitada") {
      const motivo = window.prompt(
        `Motivo opcional para rejeitar "${sugestao.nome}" (ou deixe em branco):`,
        sugestao.observacao_admin || "",
      );
      if (motivo === null) return;
      observacaoAdmin = motivo.trim() || null;
    }

    setProcessandoId(sugestao.id);
    try {
      const resp = await atualizarStatusSugestaoAdmin(sugestao.id, {
        status: novoStatus,
        observacao_admin: observacaoAdmin,
      });
      mostrarAlerta(
        resp.mensagem || "Status da sugestão atualizado!",
        "sucesso",
        3000,
      );
      await Promise.all([carregar(), aoAlterarDados()]);
    } catch (erro) {
      const msg =
        erro instanceof ApiError
          ? erro.message
          : "Não foi possível atualizar a sugestão agora.";
      mostrarAlerta(msg, "erro", 4500);
    } finally {
      setProcessandoId(null);
    }
  }

  async function excluirSugestao(sugestao: SugestaoPonto) {
    if (
      !window.confirm(
        `Excluir permanentemente a sugestão "${sugestao.nome}" (#${sugestao.id})?`,
      )
    ) {
      return;
    }

    setProcessandoId(sugestao.id);
    try {
      const resp = await excluirSugestaoAdmin(sugestao.id);
      mostrarAlerta(resp.mensagem || "Sugestão excluída.", "sucesso", 3000);
      await Promise.all([carregar(), aoAlterarDados()]);
    } catch (erro) {
      const msg =
        erro instanceof ApiError
          ? erro.message
          : "Erro ao excluir a sugestão.";
      mostrarAlerta(msg, "erro", 4500);
    } finally {
      setProcessandoId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-ink">
            Sugestões da Comunidade ({total})
          </h2>
          <p className="text-xs text-ink-muted">
            Modere novos locais e pedidos de correção enviados pelos moradores e
            visitantes
          </p>
        </div>

        <button
          type="button"
          onClick={() => void carregar()}
          disabled={carregando}
          className="btn-sutil inline-flex min-h-[40px] items-center justify-center rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent disabled:opacity-60"
        >
          {carregando ? "Atualizando..." : "Atualizar fila"}
        </button>
      </div>

      {/* Estado amigável enquanto o backend ainda não tem a tabela sugestoes_pontos */}
      {apiNaoDisponivel ? (
        <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent">
              Aguardando ativação no backend
            </span>
            <h3 className="font-display text-lg font-bold text-ink">
              Moderação pronta no front-end — conecte as rotas de sugestões no
              backend
            </h3>
            <p className="text-sm leading-relaxed text-ink-secondary">
              Os botões <strong>Sugerir novo local</strong> (em{" "}
              <code>/servicos</code>) e <strong>Sugerir correção</strong> (em{" "}
              <code>/servicos/[id]</code>) já estão ativos para a comunidade com
              fallback automático para{" "}
              <a
                href={`mailto:${EMAIL_COLABORACAO}`}
                className="font-semibold text-accent hover:underline"
              >
                {EMAIL_COLABORACAO}
              </a>
              . Assim que a tabela <code>sugestoes_pontos</code> e as rotas{" "}
              <code>POST /api/sugestoes</code> e{" "}
              <code>/api/admin/sugestoes</code> forem publicadas no backend,
              todas as contribuições aparecerão aqui automaticamente.
            </p>
          </div>
        </section>
      ) : (
        <>
          {/* Filtros */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <input
              type="search"
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value);
                setPagina(1);
              }}
              placeholder="Buscar por nome do local, bairro, endereço ou mensagem..."
              aria-label="Buscar sugestões"
              className="rounded-xl border border-line bg-surface px-4 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm md:col-span-6"
            />

            <select
              value={statusFiltro}
              onChange={(e) => {
                setStatusFiltro(
                  e.target.value as StatusSugestaoPonto | "todas",
                );
                setPagina(1);
              }}
              aria-label="Filtrar sugestões por status"
              className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base font-medium text-ink focus:border-accent focus:outline-none sm:text-sm md:col-span-3"
            >
              <option value="pendente">Pendentes</option>
              <option value="aprovada">Aprovadas</option>
              <option value="rejeitada">Rejeitadas</option>
              <option value="todas">Todos os status</option>
            </select>

            <select
              value={tipoFiltro}
              onChange={(e) => {
                setTipoFiltro(e.target.value as TipoSugestaoPonto | "todos");
                setPagina(1);
              }}
              aria-label="Filtrar sugestões por tipo"
              className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base font-medium text-ink focus:border-accent focus:outline-none sm:text-sm md:col-span-3"
            >
              <option value="todos">Todos os tipos</option>
              <option value="novo_local">Novos locais</option>
              <option value="correcao">Correções</option>
            </select>
          </div>

          {/* Lista */}
          {carregando ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="skeleton-shimmer h-36 rounded-2xl border border-line"
                />
              ))}
            </div>
          ) : itens.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-ink-muted">
              Nenhuma sugestão encontrada com os filtros atuais.
            </div>
          ) : (
            <div className="space-y-4">
              {itens.map((sug) => {
                const badgeStatus = ROTULO_STATUS[sug.status];
                const ehCorrecao = sug.tipo === "correcao";
                const ocupado = processandoId === sug.id;

                return (
                  <article
                    key={sug.id}
                    className="rounded-2xl border border-line bg-surface p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeStatus.classe}`}
                          >
                            {badgeStatus.texto}
                          </span>
                          <span className="inline-flex rounded-full border border-line bg-page px-2.5 py-0.5 text-[11px] font-semibold text-ink-secondary">
                            {ehCorrecao ? "Correção" : "Novo local"}
                          </span>
                          {sug.id_ponto && (
                            <Link
                              href={`/servicos/${sug.id_ponto}`}
                              target="_blank"
                              className="text-xs font-semibold text-accent hover:underline"
                            >
                              Local #{sug.id_ponto} ↗
                            </Link>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-ink">
                          {sug.nome}
                        </h3>
                        <p className="text-xs text-ink-muted">
                          #{sug.id} · Enviada em{" "}
                          {formatarDataHora(sug.criado_em)}
                          {sug.nome_contato || sug.email_contato
                            ? ` · Por ${[sug.nome_contato, sug.email_contato].filter(Boolean).join(" — ")}`
                            : ""}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {sug.id_ponto && (
                          <button
                            type="button"
                            onClick={() => aoAbrirEdicaoPonto(sug.id_ponto!)}
                            className="btn-sutil rounded-lg border border-line bg-page px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                          >
                            Editar ponto #{sug.id_ponto}
                          </button>
                        )}
                        {sug.status !== "aprovada" && (
                          <button
                            type="button"
                            disabled={ocupado}
                            onClick={() => void alterarStatus(sug, "aprovada")}
                            className="btn-sutil rounded-lg border border-success/45 bg-success-soft px-3 py-1.5 text-xs font-semibold text-success hover:border-success disabled:opacity-50"
                          >
                            Marcar aprovada
                          </button>
                        )}
                        {sug.status !== "rejeitada" && (
                          <button
                            type="button"
                            disabled={ocupado}
                            onClick={() => void alterarStatus(sug, "rejeitada")}
                            className="btn-sutil rounded-lg border border-danger/45 bg-danger-soft px-3 py-1.5 text-xs font-semibold text-danger hover:border-danger disabled:opacity-50"
                          >
                            Rejeitar
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={ocupado}
                          onClick={() => void excluirSugestao(sug)}
                          className="btn-sutil rounded-lg border border-line bg-page px-3 py-1.5 text-xs font-semibold text-ink-muted hover:border-danger hover:text-danger disabled:opacity-50"
                        >
                          Excluir
                        </button>
                      </div>
                    </div>

                    {sug.mensagem && (
                      <div className="mt-3 rounded-xl border border-line bg-page p-3.5 text-sm text-ink-secondary">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                          Mensagem do colaborador
                        </p>
                        <p className="mt-1 whitespace-pre-line">
                          {sug.mensagem}
                        </p>
                      </div>
                    )}

                    <dl className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
                      {sug.categoria_sugerida && (
                        <div className="rounded-lg bg-page px-3 py-2">
                          <dt className="font-semibold text-ink-muted">
                            Categoria
                          </dt>
                          <dd className="mt-0.5 text-ink">
                            {sug.categoria_sugerida}
                            {sug.subcategoria ? ` · ${sug.subcategoria}` : ""}
                          </dd>
                        </div>
                      )}
                      {sug.endereco && (
                        <div className="rounded-lg bg-page px-3 py-2">
                          <dt className="font-semibold text-ink-muted">
                            Endereço / Bairro
                          </dt>
                          <dd className="mt-0.5 text-ink">
                            {sug.endereco}
                            {sug.bairro ? ` — ${sug.bairro}` : ""}
                          </dd>
                        </div>
                      )}
                      {sug.telefone && (
                        <div className="rounded-lg bg-page px-3 py-2">
                          <dt className="font-semibold text-ink-muted">
                            Telefone
                          </dt>
                          <dd className="mt-0.5 font-mono text-ink">
                            {sug.telefone}
                          </dd>
                        </div>
                      )}
                      {sug.whatsapp && (
                        <div className="rounded-lg bg-page px-3 py-2">
                          <dt className="font-semibold text-ink-muted">
                            WhatsApp
                          </dt>
                          <dd className="mt-0.5 font-mono text-ink">
                            {sug.whatsapp}
                          </dd>
                        </div>
                      )}
                      {sug.horario_funcionamento && (
                        <div className="rounded-lg bg-page px-3 py-2">
                          <dt className="font-semibold text-ink-muted">
                            Horário
                          </dt>
                          <dd className="mt-0.5 text-ink">
                            {sug.horario_funcionamento}
                          </dd>
                        </div>
                      )}
                      {sug.site_ou_instagram && (
                        <div className="rounded-lg bg-page px-3 py-2">
                          <dt className="font-semibold text-ink-muted">
                            Site / Instagram
                          </dt>
                          <dd className="mt-0.5 truncate text-ink">
                            {sug.site_ou_instagram}
                          </dd>
                        </div>
                      )}
                    </dl>

                    {sug.observacao_admin && (
                      <p className="mt-3 text-xs text-ink-muted">
                        <strong>Nota da moderação:</strong>{" "}
                        {sug.observacao_admin}
                      </p>
                    )}
                  </article>
                );
              })}

              {totalPaginas > 1 && (
                <div className="flex items-center justify-between pt-2 text-xs">
                  <span className="text-ink-muted">
                    Página {pagina} de {totalPaginas}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={pagina <= 1}
                      onClick={() => setPagina((p) => Math.max(1, p - 1))}
                      className="btn-sutil rounded-lg border border-line bg-surface px-3 py-1.5 font-semibold text-ink disabled:opacity-50"
                    >
                      Anterior
                    </button>
                    <button
                      type="button"
                      disabled={pagina >= totalPaginas}
                      onClick={() =>
                        setPagina((p) => Math.min(totalPaginas, p + 1))
                      }
                      className="btn-sutil rounded-lg border border-line bg-surface px-3 py-1.5 font-semibold text-ink disabled:opacity-50"
                    >
                      Próxima
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
