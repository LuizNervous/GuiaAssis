"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import {
  ACOES_AUDITORIA_LABELS,
  buscarResumoAdmin,
  listarAuditoriaAdmin,
  listarCategoriasAdmin,
  verificarSessaoAdmin,
  type AdminVerificado,
  type LogAuditoria,
  type ResumoAdminCompleto,
} from "@/lib/adminApi";
import { ApiError, listarPontos } from "@/lib/api";
import { montarUrlLogin } from "@/lib/redirecionamento";
import type { Categoria, Ponto } from "@/types";
import { AbaAuditoriaAdmin } from "./AbaAuditoriaAdmin";
import { AbaAvaliacoesAdmin } from "./AbaAvaliacoesAdmin";
import { AbaCategoriasAdmin } from "./AbaCategoriasAdmin";
import { AbaPontosAdmin } from "./AbaPontosAdmin";
import { AbaSugestoesAdmin } from "./AbaSugestoesAdmin";
import { AbaUsuariosAdmin } from "./AbaUsuariosAdmin";

type AbaAdmin =
  | "resumo"
  | "pontos"
  | "sugestoes"
  | "categorias"
  | "usuarios"
  | "avaliacoes"
  | "auditoria";

export function AdminDashboardClient() {
  const router = useRouter();
  const { usuario, carregando: carregandoAuth, sair } = useAuth();
  const { mostrarAlerta } = useToast();

  const [verificando, setVerificando] = useState(true);
  const [adminInfo, setAdminInfo] = useState<AdminVerificado | null>(null);
  const [abaAtiva, setAbaAtiva] = useState<AbaAdmin>("resumo");
  const [filtroCategoriaPontos, setFiltroCategoriaPontos] = useState("");
  const [solicitacaoEdicaoPonto, setSolicitacaoEdicaoPonto] = useState<{
    id: number;
    seq: number;
  } | null>(null);

  const [resumo, setResumo] = useState<ResumoAdminCompleto | null>(null);
  const [pontos, setPontos] = useState<Ponto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [ultimosLogs, setUltimosLogs] = useState<LogAuditoria[]>([]);
  const [carregandoBase, setCarregandoBase] = useState(false);

  const carregarDadosBase = useCallback(async () => {
    setCarregandoBase(true);
    try {
      const [resResumo, resPontos, resCats, resLogs] = await Promise.all([
        buscarResumoAdmin(),
        listarPontos(0),
        listarCategoriasAdmin(),
        listarAuditoriaAdmin({ pagina: 1, limite: 5 }),
      ]);
      setResumo(resResumo);
      setPontos(resPontos);
      setCategorias(resCats);
      setUltimosLogs(resLogs.itens);
    } catch {
      mostrarAlerta(
        "Alguns dados do painel não puderam ser atualizados agora.",
        "erro",
      );
    } finally {
      setCarregandoBase(false);
    }
  }, [mostrarAlerta]);

  // Verificação estrita no servidor via cookies HttpOnly
  useEffect(() => {
    if (carregandoAuth) return;

    if (!usuario) {
      mostrarAlerta(
        "Entre com uma conta de administrador para acessar o painel.",
        "erro",
        4000,
      );
      router.replace(
        montarUrlLogin(`${window.location.pathname}${window.location.search}`),
      );
      return;
    }

    let ativo = true;
    verificarSessaoAdmin()
      .then((resp) => {
        if (!ativo) return;
        if (!resp.admin || !resp.usuario) {
          router.replace("/");
          return;
        }
        setAdminInfo(resp.usuario);
        setVerificando(false);
        void carregarDadosBase();
      })
      .catch((erro) => {
        if (!ativo) return;
        if (erro instanceof ApiError && erro.status === 401) {
          void sair({ silencioso: true });
          mostrarAlerta("Sessão expirada. Faça login novamente.", "erro", 4000);
          router.replace(
            montarUrlLogin(
              `${window.location.pathname}${window.location.search}`,
            ),
          );
        } else {
          mostrarAlerta(
            "Acesso negado: esta área é restrita a administradores.",
            "erro",
            4500,
          );
          router.replace("/");
        }
      });

    return () => {
      ativo = false;
    };
  }, [carregandoAuth, carregarDadosBase, mostrarAlerta, router, sair, usuario]);

  if (carregandoAuth || verificando || !adminInfo || !usuario) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-sm rounded-2xl border border-line bg-surface p-8">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          <p className="mt-4 text-sm font-semibold text-ink">
            Verificando credenciais no servidor...
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Área protegida por validação de permissão administrativa.
          </p>
        </div>
      </div>
    );
  }

  const maxPontosCategoria = Math.max(
    1,
    ...categorias.map((c) => Number(c.total_pontos || 0)),
  );

  const abas: { id: AbaAdmin; rotulo: string; badge?: number }[] = [
    { id: "resumo", rotulo: "Visão Geral" },
    { id: "pontos", rotulo: "Pontos", badge: resumo?.total_pontos },
    {
      id: "sugestoes",
      rotulo: "Sugestões",
      badge: resumo?.total_sugestoes_pendentes,
    },
    { id: "categorias", rotulo: "Categorias", badge: resumo?.total_categorias },
    { id: "usuarios", rotulo: "Usuários", badge: resumo?.total_usuarios },
    { id: "avaliacoes", rotulo: "Avaliações", badge: resumo?.total_avaliacoes },
    { id: "auditoria", rotulo: "Auditoria" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Cabeçalho do Painel */}
      <header className="anim-hero-1 rounded-3xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-accent-contrast">
                Painel Administrativo
              </span>
              <span className="text-xs text-ink-muted">
                Sessão verificada: {adminInfo.nome} ({adminInfo.email})
              </span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Central de Gestão do Guia Assis
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={carregandoBase}
              onClick={() => void carregarDadosBase()}
              className="btn-sutil rounded-xl border border-line bg-page px-4 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent disabled:opacity-60"
            >
              {carregandoBase ? "Atualizando..." : "Atualizar dados"}
            </button>
            <Link
              href="/perfil"
              className="btn-sutil rounded-xl border border-line bg-page px-4 py-2 text-xs font-semibold text-ink hover:border-accent"
            >
              Meu Perfil
            </Link>
          </div>
        </div>

        {/* Navegação por abas */}
        <nav
          role="tablist"
          aria-label="Seções administrativas"
          className="no-scrollbar mt-6 flex gap-2 overflow-x-auto border-t border-line pt-4"
        >
          {abas.map((aba) => {
            const ativa = abaAtiva === aba.id;
            return (
              <button
                key={aba.id}
                type="button"
                role="tab"
                aria-selected={ativa}
                onClick={() => setAbaAtiva(aba.id)}
                className={`btn-sutil inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm ${
                  ativa
                    ? "bg-accent text-accent-contrast"
                    : "border border-line bg-page text-ink-secondary hover:border-accent hover:text-ink"
                }`}
              >
                <span>{aba.rotulo}</span>
                {typeof aba.badge === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      ativa
                        ? "bg-white/20 text-white"
                        : "bg-subtle text-ink-muted"
                    }`}
                  >
                    {aba.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Conteúdo das Abas */}
      <div className="mt-7">
        {/* ABA 1: VISÃO GERAL / DASHBOARD */}
        {abaAtiva === "resumo" && (
          <div className="space-y-8">
            {/* 6 KPIs */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              <article className="card-moderno rounded-2xl border border-line bg-surface p-5">
                <span className="text-xs font-semibold text-ink-muted">
                  Locais Mapeados
                </span>
                <strong className="mt-1 block font-display text-3xl font-bold text-ink">
                  {resumo?.total_pontos ?? "—"}
                </strong>
                <span className="mt-1 block text-xs text-ink-muted">
                  Em {resumo?.categorias_em_uso ?? 0} categorias ativas
                </span>
              </article>

              <article className="card-moderno rounded-2xl border border-line bg-surface p-5">
                <span className="text-xs font-semibold text-ink-muted">
                  Categorias
                </span>
                <strong className="mt-1 block font-display text-3xl font-bold text-ink">
                  {resumo?.total_categorias ?? "—"}
                </strong>
                <span className="mt-1 block text-xs text-ink-muted">
                  Segmentos cadastrados
                </span>
              </article>

              <article className="card-moderno rounded-2xl border border-line bg-surface p-5">
                <span className="text-xs font-semibold text-ink-muted">
                  Avaliações
                </span>
                <strong className="mt-1 block font-display text-3xl font-bold text-ink">
                  {resumo?.total_avaliacoes ?? "—"}
                </strong>
                <span className="mt-1 block text-xs text-ink-muted">
                  Nota média geral: ★{" "}
                  {(resumo?.media_avaliacoes ?? 0).toFixed(1)}
                </span>
              </article>

              <article className="card-moderno rounded-2xl border border-line bg-surface p-5">
                <span className="text-xs font-semibold text-ink-muted">
                  Usuários Totais
                </span>
                <strong className="mt-1 block font-display text-3xl font-bold text-ink">
                  {resumo?.total_usuarios ?? "—"}
                </strong>
                <span className="mt-1 block text-xs text-ink-muted">
                  {resumo?.total_pendentes ?? 0} com e-mail pendente
                </span>
              </article>

              <article className="card-moderno rounded-2xl border border-line bg-surface p-5">
                <span className="text-xs font-semibold text-ink-muted">
                  Administradores Ativos
                </span>
                <strong className="mt-1 block font-display text-3xl font-bold text-accent">
                  {resumo?.total_admins ?? "—"}
                </strong>
                <span className="mt-1 block text-xs text-ink-muted">
                  Protegido contra remoção do último admin
                </span>
              </article>

              <article className="card-moderno rounded-2xl border border-line bg-surface p-5">
                <span className="text-xs font-semibold text-ink-muted">
                  Contas Bloqueadas
                </span>
                <strong className="mt-1 block font-display text-3xl font-bold text-[var(--danger)]">
                  {resumo?.total_bloqueados ?? "—"}
                </strong>
                <span className="mt-1 block text-xs text-ink-muted">
                  Sessões invalidadas no servidor
                </span>
              </article>
            </div>

            {/* Distribuição por categoria + Últimas ações de auditoria */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <section className="rounded-2xl border border-line bg-surface p-6 lg:col-span-7">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-ink">
                      Distribuição de Pontos por Categoria
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Clique em uma categoria para filtrar os pontos
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAbaAtiva("pontos")}
                    className="text-xs font-semibold text-accent hover:underline"
                  >
                    Gerenciar pontos →
                  </button>
                </div>

                <div className="mt-5 space-y-3">
                  {categorias.map((cat) => {
                    const qtd = Number(cat.total_pontos || 0);
                    const pct = Math.round((qtd / maxPontosCategoria) * 100);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setFiltroCategoriaPontos(String(cat.id));
                          setAbaAtiva("pontos");
                        }}
                        className="group block w-full text-left"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-ink group-hover:text-accent">
                            {cat.nome}
                          </span>
                          <span className="font-mono text-ink-muted">
                            {qtd}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-subtle">
                          <div
                            className="h-full rounded-full bg-accent transition-all duration-500"
                            style={{ width: `${Math.max(pct, qtd > 0 ? 4 : 0)}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-2xl border border-line bg-surface p-6 lg:col-span-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-ink">
                      Últimas Ações (Auditoria)
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Rastreabilidade recente do painel
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAbaAtiva("auditoria")}
                    className="text-xs font-semibold text-accent hover:underline"
                  >
                    Ver tudo →
                  </button>
                </div>

                {ultimosLogs.length === 0 ? (
                  <p className="mt-5 text-xs text-ink-muted">
                    Nenhuma ação registrada ainda.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-line">
                    {ultimosLogs.map((log) => (
                      <li key={log.id} className="py-3 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-accent">
                            {ACOES_AUDITORIA_LABELS[log.acao] || log.acao}
                          </span>
                          <span className="text-[11px] text-ink-muted">
                            {log.admin_nome || "Admin"}
                          </span>
                        </div>
                        {log.detalhes && (
                          <p className="mt-0.5 line-clamp-2 text-ink-secondary">
                            {log.detalhes}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        )}

        {/* ABA 2: PONTOS */}
        {abaAtiva === "pontos" && (
          <AbaPontosAdmin
            pontos={pontos}
            categorias={categorias}
            filtroCategoriaInicial={filtroCategoriaPontos}
            solicitacaoEdicao={solicitacaoEdicaoPonto}
            aoAtualizarDados={() => carregarDadosBase()}
          />
        )}

        {/* ABA 2.5: SUGESTÕES DA COMUNIDADE */}
        {abaAtiva === "sugestoes" && (
          <AbaSugestoesAdmin
            aoAlterarDados={() => carregarDadosBase()}
            aoAbrirEdicaoPonto={(idPonto) => {
              setSolicitacaoEdicaoPonto((atual) => ({
                id: idPonto,
                seq: (atual?.seq ?? 0) + 1,
              }));
              setAbaAtiva("pontos");
            }}
          />
        )}

        {/* ABA 3: CATEGORIAS */}
        {abaAtiva === "categorias" && (
          <AbaCategoriasAdmin
            categorias={categorias}
            aoAtualizarDados={() => carregarDadosBase()}
            aoFiltrarPontosPorCategoria={(idCat) => {
              setFiltroCategoriaPontos(idCat);
              setAbaAtiva("pontos");
            }}
          />
        )}

        {/* ABA 4: USUÁRIOS */}
        {abaAtiva === "usuarios" && (
          <AbaUsuariosAdmin
            adminInfo={adminInfo}
            aoAlterarDados={() => carregarDadosBase()}
          />
        )}

        {/* ABA 5: AVALIAÇÕES */}
        {abaAtiva === "avaliacoes" && (
          <AbaAvaliacoesAdmin
            categorias={categorias}
            aoAlterarDados={() => carregarDadosBase()}
          />
        )}

        {/* ABA 6: AUDITORIA */}
        {abaAtiva === "auditoria" && <AbaAuditoriaAdmin />}
      </div>
    </div>
  );
}
