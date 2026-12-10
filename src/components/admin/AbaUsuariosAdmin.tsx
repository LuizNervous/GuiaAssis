"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/contexts/ToastContext";
import {
  alterarBloqueioUsuario,
  alterarCargoAdmin,
  excluirUsuarioAdmin,
  listarUsuariosAdmin,
  type AdminVerificado,
  type UsuarioAdminDetalhado,
} from "@/lib/adminApi";
import { ApiError } from "@/lib/api";
import { urlFotoUsuario } from "@/lib/imagens";
import {
  ModalReconfirmacaoAdmin,
  type DadosReconfirmacao,
} from "./ModalReconfirmacaoAdmin";

interface AbaUsuariosAdminProps {
  token: string;
  adminInfo: AdminVerificado;
  aoAlterarDados: () => Promise<void>;
}

type AcaoCritica =
  | { tipo: "promover"; alvo: UsuarioAdminDetalhado }
  | { tipo: "rebaixar"; alvo: UsuarioAdminDetalhado }
  | { tipo: "excluir"; alvo: UsuarioAdminDetalhado };

export function AbaUsuariosAdmin({
  token,
  adminInfo,
  aoAlterarDados,
}: AbaUsuariosAdminProps) {
  const { mostrarAlerta } = useToast();

  const [usuarios, setUsuarios] = useState<UsuarioAdminDetalhado[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [carregando, setCarregando] = useState(true);

  const [busca, setBusca] = useState("");
  const [cargo, setCargo] = useState("todos");
  const [status, setStatus] = useState("todos");
  const [ordenar, setOrdenar] = useState("id");

  // Modal de bloqueio
  const [alvoBloqueio, setAlvoBloqueio] =
    useState<UsuarioAdminDetalhado | null>(null);
  const [motivoBloqueio, setMotivoBloqueio] = useState("");
  const [processandoBloqueio, setProcessandoBloqueio] = useState(false);

  // Modal de reconfirmação para ações críticas
  const [acaoCritica, setAcaoCritica] = useState<AcaoCritica | null>(null);
  const [processandoCritica, setProcessandoCritica] = useState(false);

  const carregarUsuarios = useCallback(async () => {
    setCarregando(true);
    try {
      const resp = await listarUsuariosAdmin(token, {
        busca: busca.trim(),
        cargo,
        status,
        ordenar,
        direcao: ordenar === "nome" ? "asc" : "desc",
        pagina,
        limite: 10,
      });
      setUsuarios(resp.itens);
      setTotal(resp.total);
      setTotalPaginas(resp.totalPaginas);
    } catch (erro) {
      mostrarAlerta(
        erro instanceof ApiError
          ? erro.message
          : "Não foi possível carregar os usuários.",
        "erro",
      );
    } finally {
      setCarregando(false);
    }
  }, [busca, cargo, mostrarAlerta, ordenar, pagina, status, token]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void carregarUsuarios();
    }, 220);
    return () => window.clearTimeout(timer);
  }, [carregarUsuarios]);

  async function confirmarBloqueio(e: React.FormEvent) {
    e.preventDefault();
    if (!alvoBloqueio) return;

    setProcessandoBloqueio(true);
    try {
      const resp = await alterarBloqueioUsuario(token, alvoBloqueio.id, {
        bloqueado: true,
        motivo: motivoBloqueio.trim() || undefined,
      });
      mostrarAlerta(resp.mensagem || "Usuário bloqueado.", "sucesso", 3200);
      setAlvoBloqueio(null);
      setMotivoBloqueio("");
      await Promise.all([carregarUsuarios(), aoAlterarDados()]);
    } catch (erro) {
      mostrarAlerta(
        erro instanceof ApiError ? erro.message : "Erro ao bloquear usuário.",
        "erro",
        4500,
      );
    } finally {
      setProcessandoBloqueio(false);
    }
  }

  async function desbloquearUsuario(u: UsuarioAdminDetalhado) {
    try {
      const resp = await alterarBloqueioUsuario(token, u.id, {
        bloqueado: false,
      });
      mostrarAlerta(resp.mensagem || "Usuário desbloqueado.", "sucesso", 3000);
      await Promise.all([carregarUsuarios(), aoAlterarDados()]);
    } catch (erro) {
      mostrarAlerta(
        erro instanceof ApiError
          ? erro.message
          : "Erro ao desbloquear usuário.",
        "erro",
        4500,
      );
    }
  }

  async function executarAcaoCritica(dados: DadosReconfirmacao) {
    if (!acaoCritica) return;
    setProcessandoCritica(true);
    try {
      if (acaoCritica.tipo === "promover" || acaoCritica.tipo === "rebaixar") {
        const resp = await alterarCargoAdmin(token, acaoCritica.alvo.id, {
          eh_admin: acaoCritica.tipo === "promover",
          senhaAdmin: dados.senhaAdmin,
          emailConfirmacao: dados.emailConfirmacao,
        });
        mostrarAlerta(resp.mensagem, "sucesso", 3500);
      } else {
        const resp = await excluirUsuarioAdmin(token, acaoCritica.alvo.id, {
          confirmacao: dados.confirmacao || "EXCLUIR",
          senhaAdmin: dados.senhaAdmin,
          emailConfirmacao: dados.emailConfirmacao,
        });
        mostrarAlerta(resp.mensagem, "sucesso", 3500);
      }
      setAcaoCritica(null);
      await Promise.all([carregarUsuarios(), aoAlterarDados()]);
    } catch (erro) {
      mostrarAlerta(
        erro instanceof ApiError ? erro.message : "Falha na operação crítica.",
        "erro",
        5000,
      );
    } finally {
      setProcessandoCritica(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-ink">
          Gestão de Usuários ({total})
        </h2>
        <p className="text-xs text-ink-muted">
          Ações sensíveis exigem reconfirmação de identidade e ficam gravadas na
          auditoria
        </p>
      </div>

      {/* Filtros */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="search"
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value);
            setPagina(1);
          }}
          placeholder="Buscar por nome ou e-mail..."
          className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
        />

        <select
          value={cargo}
          onChange={(e) => {
            setCargo(e.target.value);
            setPagina(1);
          }}
          aria-label="Filtrar por cargo"
          className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
        >
          <option value="todos">Todos os cargos</option>
          <option value="admin">Somente admins</option>
          <option value="comum">Usuários comuns</option>
        </select>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPagina(1);
          }}
          aria-label="Filtrar por status"
          className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
        >
          <option value="todos">Todos os status</option>
          <option value="ativo">Ativos (verificados)</option>
          <option value="pendente">E-mail pendente</option>
          <option value="bloqueado">Bloqueados</option>
        </select>

        <select
          value={ordenar}
          onChange={(e) => {
            setOrdenar(e.target.value);
            setPagina(1);
          }}
          aria-label="Ordenar usuários"
          className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
        >
          <option value="id">Mais recentes</option>
          <option value="nome">Nome (A–Z)</option>
          <option value="total_avaliacoes">Mais avaliações</option>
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
      ) : usuarios.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-ink-muted">
          Nenhum usuário encontrado com esses filtros.
        </div>
      ) : (
        <div className="space-y-3">
          {usuarios.map((u) => {
            const ehProprio = u.id === adminInfo.id;

            return (
              <article
                key={u.id}
                className="card-moderno flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 lg:flex-row lg:items-center"
              >
                <div className="flex items-start gap-3.5">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-line bg-subtle">
                    <Image
                      src={urlFotoUsuario(u.foto_url)}
                      alt={u.nome}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="text-sm font-bold text-ink">{u.nome}</h3>
                      {ehProprio && (
                        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent">
                          Você
                        </span>
                      )}
                      {u.eh_admin && (
                        <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-contrast">
                          Admin
                        </span>
                      )}
                      {u.bloqueado ? (
                        <span className="rounded-full bg-[var(--danger-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--danger)]">
                          Bloqueado
                        </span>
                      ) : !u.email_verificado ? (
                        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-600">
                          Pendente
                        </span>
                      ) : (
                        <span className="rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--success)]">
                          Ativo
                        </span>
                      )}
                      {u.tem_google && (
                        <span className="rounded-full bg-subtle px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                          Google
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-ink-muted">{u.email}</p>
                    <p className="mt-1 text-[11px] text-ink-muted">
                      ID #{u.id} · {u.total_avaliacoes} avaliações ·{" "}
                      {u.total_favoritos} favoritos
                    </p>
                    {u.bloqueado && u.motivo_bloqueio && (
                      <p className="mt-1 text-xs font-medium text-[var(--danger)]">
                        Motivo do bloqueio: {u.motivo_bloqueio}
                      </p>
                    )}
                  </div>
                </div>

                {/* Ações (bloqueadas para a própria conta) */}
                {!ehProprio && (
                  <div className="flex flex-wrap gap-2 border-t border-line pt-3 lg:border-t-0 lg:pt-0">
                    {u.bloqueado ? (
                      <button
                        type="button"
                        onClick={() => void desbloquearUsuario(u)}
                        className="btn-sutil rounded-lg border border-[var(--success)]/50 bg-page px-3 py-1.5 text-xs font-semibold text-[var(--success)]"
                      >
                        Desbloquear
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setAlvoBloqueio(u);
                          setMotivoBloqueio("");
                        }}
                        className="btn-sutil rounded-lg border border-amber-500/50 bg-page px-3 py-1.5 text-xs font-semibold text-amber-600"
                      >
                        Bloquear
                      </button>
                    )}

                    {u.eh_admin ? (
                      <button
                        type="button"
                        onClick={() =>
                          setAcaoCritica({ tipo: "rebaixar", alvo: u })
                        }
                        className="btn-sutil rounded-lg border border-line bg-page px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent"
                      >
                        Remover Admin
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={u.bloqueado || !u.email_verificado}
                        title={
                          u.bloqueado || !u.email_verificado
                            ? "Apenas contas ativas e verificadas podem ser promovidas"
                            : "Promover para administrador"
                        }
                        onClick={() =>
                          setAcaoCritica({ tipo: "promover", alvo: u })
                        }
                        className="btn-sutil rounded-lg border border-accent/50 bg-page px-3 py-1.5 text-xs font-semibold text-accent hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Tornar Admin
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setAcaoCritica({ tipo: "excluir", alvo: u })
                      }
                      className="btn-sutil rounded-lg border border-[var(--danger)]/50 bg-page px-3 py-1.5 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                    >
                      Excluir
                    </button>
                  </div>
                )}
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

      {/* Modal de Bloqueio com Motivo */}
      {alvoBloqueio && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[1250] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => !processandoBloqueio && setAlvoBloqueio(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="anim-card-in w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-2xl"
          >
            <h3 className="font-display text-lg font-bold text-ink">
              Bloquear {alvoBloqueio.nome}?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              As sessões ativas deste usuário serão invalidadas imediatamente no
              servidor.
            </p>

            <form onSubmit={confirmarBloqueio} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="motivo-bloqueio"
                  className="mb-1 block text-xs font-semibold text-ink"
                >
                  Motivo do bloqueio (opcional, registrado na auditoria)
                </label>
                <textarea
                  id="motivo-bloqueio"
                  rows={3}
                  maxLength={255}
                  value={motivoBloqueio}
                  onChange={(e) => setMotivoBloqueio(e.target.value)}
                  placeholder="Ex.: Spam em avaliações ou uso indevido..."
                  className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  disabled={processandoBloqueio}
                  onClick={() => setAlvoBloqueio(null)}
                  className="rounded-xl border border-line bg-page px-4 py-2 text-xs font-semibold text-ink"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={processandoBloqueio}
                  className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
                >
                  {processandoBloqueio ? "Bloqueando..." : "Confirmar bloqueio"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Reconfirmação de Segurança */}
      <ModalReconfirmacaoAdmin
        aberto={Boolean(acaoCritica)}
        adminInfo={adminInfo}
        processando={processandoCritica}
        perigoso={acaoCritica?.tipo === "excluir"}
        exigirPalavraExcluir={acaoCritica?.tipo === "excluir"}
        titulo={
          acaoCritica?.tipo === "promover"
            ? `Promover ${acaoCritica.alvo.nome} a Administrador?`
            : acaoCritica?.tipo === "rebaixar"
              ? `Remover privilégios de ${acaoCritica.alvo.nome}?`
              : acaoCritica?.tipo === "excluir"
                ? `Excluir ${acaoCritica.alvo.nome} permanentemente?`
                : ""
        }
        descricao={
          acaoCritica?.tipo === "promover"
            ? `Esta conta (${acaoCritica.alvo.email}) passará a ter acesso completo ao painel administrativo.`
            : acaoCritica?.tipo === "rebaixar"
              ? `A sessão de ${acaoCritica.alvo.email} será encerrada e o acesso ao painel será revogado imediatamente.`
              : acaoCritica?.tipo === "excluir"
                ? `Todos os dados, favoritos, avaliações e foto de perfil de ${acaoCritica.alvo.email} serão apagados de forma irreversível.`
                : ""
        }
        textoBotao={
          acaoCritica?.tipo === "promover"
            ? "Confirmar promoção"
            : acaoCritica?.tipo === "rebaixar"
              ? "Remover admin"
              : "Excluir permanentemente"
        }
        aoCancelar={() => setAcaoCritica(null)}
        aoConfirmar={executarAcaoCritica}
      />
    </div>
  );
}
