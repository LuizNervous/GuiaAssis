"use client";

import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/contexts/ToastContext";
import {
  ACOES_AUDITORIA_LABELS,
  listarAuditoriaAdmin,
  type LogAuditoria,
} from "@/lib/adminApi";
import { ApiError } from "@/lib/api";

function formatarDataHora(iso: string): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "medium",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

// Proteção contra CSV Formula Injection (=, +, -, @)
function escaparCelulaCsv(valor: unknown): string {
  const texto = String(valor ?? "");
  const seguro = /^[=+\-@\t\r]/.test(texto) ? `'${texto}` : texto;
  return `"${seguro.replace(/"/g, '""')}"`;
}

export function AbaAuditoriaAdmin({ token }: { token: string }) {
  const { mostrarAlerta } = useToast();

  const [logs, setLogs] = useState<LogAuditoria[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [carregando, setCarregando] = useState(true);

  const [busca, setBusca] = useState("");
  const [acao, setAcao] = useState("");
  const [alvoTipo, setAlvoTipo] = useState("");

  const carregarLogs = useCallback(async () => {
    setCarregando(true);
    try {
      const resp = await listarAuditoriaAdmin(token, {
        busca: busca.trim(),
        acao,
        alvo_tipo: alvoTipo,
        pagina,
        limite: 12,
      });
      setLogs(resp.itens);
      setTotal(resp.total);
      setTotalPaginas(resp.totalPaginas);
    } catch (erro) {
      mostrarAlerta(
        erro instanceof ApiError
          ? erro.message
          : "Erro ao consultar a auditoria.",
        "erro",
      );
    } finally {
      setCarregando(false);
    }
  }, [acao, alvoTipo, busca, mostrarAlerta, pagina, token]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void carregarLogs();
    }, 220);
    return () => window.clearTimeout(timer);
  }, [carregarLogs]);

  function exportarCsv() {
    if (logs.length === 0) {
      mostrarAlerta("Não há registros nesta página para exportar.", "info");
      return;
    }

    const cabecalho = [
      "ID",
      "Data/Hora",
      "Administrador",
      "E-mail Admin",
      "Ação",
      "Alvo",
      "ID Alvo",
      "Detalhes",
      "IP",
    ];
    const linhas = logs.map((l) =>
      [
        l.id,
        formatarDataHora(l.criado_em),
        l.admin_nome || "",
        l.admin_email || "",
        ACOES_AUDITORIA_LABELS[l.acao] || l.acao,
        l.alvo_tipo,
        l.alvo_id ?? "",
        l.detalhes || "",
        l.ip || "",
      ]
        .map(escaparCelulaCsv)
        .join(";"),
    );

    const conteudo = `\uFEFF${cabecalho.join(";")}\n${linhas.join("\n")}`;
    const blob = new Blob([conteudo], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `auditoria-guia-assis-p${pagina}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    mostrarAlerta("Relatório CSV exportado com segurança!", "sucesso", 2800);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-ink">
            Log de Auditoria ({total})
          </h2>
          <p className="text-xs text-ink-muted">
            Histórico imutável (somente leitura) de todas as ações
            administrativas
          </p>
        </div>

        <button
          type="button"
          onClick={exportarCsv}
          className="btn-sutil inline-flex min-h-[40px] items-center justify-center rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
        >
          Exportar CSV desta página
        </button>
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
          placeholder="Buscar por admin, e-mail ou detalhe..."
          className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
        />

        <select
          value={acao}
          onChange={(e) => {
            setAcao(e.target.value);
            setPagina(1);
          }}
          aria-label="Filtrar por ação"
          className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
        >
          <option value="">Todas as ações</option>
          {Object.entries(ACOES_AUDITORIA_LABELS).map(([chave, label]) => (
            <option key={chave} value={chave}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={alvoTipo}
          onChange={(e) => {
            setAlvoTipo(e.target.value);
            setPagina(1);
          }}
          aria-label="Filtrar por tipo de alvo"
          className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
        >
          <option value="">Todos os alvos</option>
          <option value="ponto">Pontos</option>
          <option value="categoria">Categorias</option>
          <option value="usuario">Usuários</option>
          <option value="avaliacao">Avaliações</option>
        </select>
      </div>

      {/* Lista de registros */}
      {carregando ? (
        <div className="space-y-2.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="skeleton-shimmer h-20 rounded-2xl border border-line"
            />
          ))}
        </div>
      ) : logs.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-ink-muted">
          Nenhum registro de auditoria encontrado.
        </div>
      ) : (
        <div className="space-y-2.5">
          {logs.map((log) => {
            const ehCritico =
              log.acao.includes("EXCLUIR") ||
              log.acao.includes("BLOQUEAR") ||
              log.acao.includes("ADMIN");

            return (
              <article
                key={log.id}
                className="rounded-2xl border border-line bg-surface p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        ehCritico
                          ? "bg-[var(--danger-soft)] text-[var(--danger)]"
                          : "bg-accent-soft text-accent"
                      }`}
                    >
                      {ACOES_AUDITORIA_LABELS[log.acao] || log.acao}
                    </span>
                    <span className="rounded-md bg-subtle px-2 py-0.5 text-[11px] font-semibold text-ink-secondary">
                      {log.alvo_tipo}
                      {log.alvo_id ? ` #${log.alvo_id}` : ""}
                    </span>
                  </div>
                  <time className="font-mono text-[11px] text-ink-muted">
                    {formatarDataHora(log.criado_em)}
                  </time>
                </div>

                {log.detalhes && (
                  <p className="mt-2 text-sm text-ink">{log.detalhes}</p>
                )}

                <p className="mt-1.5 text-[11px] text-ink-muted">
                  Admin:{" "}
                  <strong className="text-ink-secondary">
                    {log.admin_nome || "Sistema"}
                  </strong>
                  {log.admin_email ? ` (${log.admin_email})` : ""}
                  {log.ip ? ` · IP: ${log.ip}` : ""}
                </p>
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
