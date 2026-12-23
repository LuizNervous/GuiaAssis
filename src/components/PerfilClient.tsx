"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useToast } from "@/contexts/ToastContext";
import {
  ApiError,
  apiRequest,
  listarAvaliacoesUsuario,
  listarFavoritosUsuario,
  listarPontos,
} from "@/lib/api";
import { urlFotoUsuario, urlImagemPonto } from "@/lib/imagens";
import { montarUrlLogin } from "@/lib/redirecionamento";
import {
  TAGS_AVALIACAO,
  type AvaliacaoUsuario,
  type Ponto,
  type TagAvaliacao,
} from "@/types";

type AbaPerfil = "visao-geral" | "favoritos" | "avaliacoes" | "configuracoes";

const FOTO_TAM_MAX = 5 * 1024 * 1024;
const FOTO_TIPOS = new Set(["image/jpeg", "image/png", "image/webp"]);

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function PerfilClient() {
  const router = useRouter();
  const {
    usuario,
    ehAdmin,
    carregando,
    favoritosIds,
    sair,
    recarregarUsuario,
    alternarFavorito,
  } = useAuth();
  const { mostrarAlerta } = useToast();

  const [abaAtiva, setAbaAtiva] = useState<AbaPerfil>("visao-geral");
  const [pontosGuia, setPontosGuia] = useState<Ponto[]>([]);
  const [favoritos, setFavoritos] = useState<Ponto[]>([]);
  const [avaliacoes, setAvaliacoes] = useState<AvaliacaoUsuario[]>([]);
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [buscaFavoritos, setBuscaFavoritos] = useState("");

  // Foto
  const inputFotoRef = useRef<HTMLInputElement | null>(null);
  const inputNomeRef = useRef<HTMLInputElement | null>(null);
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [erroFoto, setErroFoto] = useState(false);

  // Edição de nome
  const [nomeEditar, setNomeEditar] = useState("");
  const [salvandoNome, setSalvandoNome] = useState(false);

  // Edição de avaliação
  const [editandoAv, setEditandoAv] = useState<AvaliacaoUsuario | null>(null);
  const [notaEdicao, setNotaEdicao] = useState(0);
  const [tagsEdicao, setTagsEdicao] = useState<TagAvaliacao[]>([]);
  const [salvandoAv, setSalvandoAv] = useState(false);

  // Confirmação de exclusão de avaliação
  const [avaliacaoParaExcluir, setAvaliacaoParaExcluir] = useState<number | null>(
    null,
  );
  const [excluindoAvaliacao, setExcluindoAvaliacao] = useState(false);
  // Exclusão de conta
  const [abrirExclusao, setAbrirExclusao] = useState(false);
  const [textoConfirmacao, setTextoConfirmacao] = useState("");
  const [senhaExclusao, setSenhaExclusao] = useState("");
  const [emailExclusao, setEmailExclusao] = useState("");
  const [excluindoConta, setExcluindoConta] = useState(false);

  useEffect(() => {
    if (!carregando && !usuario) {
      router.replace(
        montarUrlLogin(`${window.location.pathname}${window.location.search}`),
      );
    }
  }, [carregando, router, usuario]);

  // Sincroniza o campo de nome quando o nome do usuário muda (sem useEffect).
  const [nomeSincronizado, setNomeSincronizado] = useState<string | undefined>(
    undefined,
  );
  if (usuario?.nome && usuario.nome !== nomeSincronizado) {
    setNomeSincronizado(usuario.nome);
    setNomeEditar(usuario.nome);
  }

  useEffect(() => {
    if (!usuario) return;
    let ativo = true;

    async function carregarListas() {
      try {
        const [resPontos, resFav, resAv] = await Promise.allSettled([
          listarPontos(300),
          listarFavoritosUsuario(),
          listarAvaliacoesUsuario(),
        ]);

        if (!ativo) return;

        if (resPontos.status === "fulfilled") {
          setPontosGuia(resPontos.value);
        }

        if (resFav.status === "fulfilled") {
          setFavoritos(resFav.value);
        } else if (
          resFav.reason instanceof ApiError &&
          resFav.reason.status === 401
        ) {
          await sair({ silencioso: true });
          if (ativo) {
            router.replace(
              montarUrlLogin(
                `${window.location.pathname}${window.location.search}`,
              ),
            );
          }
          return;
        }

        if (resAv.status === "fulfilled") {
          setAvaliacoes(resAv.value);
        }
      } catch {
        if (ativo) {
          mostrarAlerta(
            "Não foi possível carregar suas atividades agora.",
            "erro",
          );
        }
      } finally {
        if (ativo) setCarregandoDados(false);
      }
    }

    void carregarListas();
    return () => {
      ativo = false;
    };
  }, [mostrarAlerta, router, sair, usuario]);

  const totalCategorias = useMemo(() => {
    const set = new Set<string>();
    for (const p of pontosGuia) {
      if (p.categoria_nome) set.add(normalizar(p.categoria_nome));
    }
    return set.size;
  }, [pontosGuia]);

  const destaquesLocais = useMemo(() => {
    return [...pontosGuia]
      .sort(
        (a, b) =>
          (Number(b.media_nota) || 0) - (Number(a.media_nota) || 0) ||
          (Number(b.total_avaliacoes) || 0) - (Number(a.total_avaliacoes) || 0),
      )
      .slice(0, 4);
  }, [pontosGuia]);

  const favoritosFiltrados = useMemo(() => {
    const termo = normalizar(buscaFavoritos);
    if (!termo) return favoritos;
    return favoritos.filter((p) =>
      normalizar(`${p.nome} ${p.endereco} ${p.categoria_nome}`).includes(termo),
    );
  }, [buscaFavoritos, favoritos]);

  if (carregando || !usuario) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-ink-muted sm:px-6 lg:px-8">
        Carregando seu perfil...
      </div>
    );
  }

  const semSenha = usuario.tem_senha === false;
  const somenteGoogle = Boolean(usuario.tem_google && semSenha);
  const fotoSrc = erroFoto
    ? "/imagens/IUsuario.png"
    : urlFotoUsuario(usuario.foto_url);

  function irParaEditarPerfil() {
    setAbaAtiva("configuracoes");
    window.setTimeout(() => {
      inputNomeRef.current?.focus();
    }, 80);
  }

  async function salvarNome(evento: React.FormEvent) {
    evento.preventDefault();
    const limpo = nomeEditar.trim().replace(/\s+/g, " ");
    if (limpo.length < 3 || !limpo.includes(" ")) {
      mostrarAlerta("Por favor, digite seu nome e sobrenome.", "erro");
      return;
    }

    setSalvandoNome(true);
    try {
      const resp = await apiRequest<{ mensagem?: string }>("/usuario", {
        method: "PUT",
        body: { nome: limpo },
      });
      await recarregarUsuario();
      mostrarAlerta(
        resp.mensagem || "Nome atualizado com sucesso!",
        "sucesso",
        3000,
      );
    } catch (erro) {
      const msg =
        erro instanceof ApiError
          ? erro.message
          : "Erro ao atualizar os dados.";
      mostrarAlerta(msg, "erro", 4500);
    } finally {
      setSalvandoNome(false);
    }
  }

  async function enviarFoto(evento: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!arquivo) return;

    if (!FOTO_TIPOS.has(arquivo.type)) {
      mostrarAlerta("Envie uma imagem JPEG, PNG ou WebP.", "erro");
      return;
    }
    if (arquivo.size > FOTO_TAM_MAX) {
      mostrarAlerta("A imagem é grande demais (máximo 5 MB).", "erro");
      return;
    }

    const formData = new FormData();
    formData.append("imagem", arquivo);

    setEnviandoFoto(true);
    try {
      const resp = await apiRequest<{ mensagem?: string }>("/usuario/foto", {
        method: "PUT",
        body: formData,
      });
      setErroFoto(false);
      await recarregarUsuario();
      mostrarAlerta(
        resp.mensagem || "Foto atualizada com sucesso!",
        "sucesso",
        3000,
      );
    } catch (erro) {
      const msg =
        erro instanceof ApiError
          ? erro.message
          : "Não foi possível salvar a imagem agora.";
      mostrarAlerta(msg, "erro", 4500);
    } finally {
      setEnviandoFoto(false);
    }
  }

  async function removerFoto() {
    setEnviandoFoto(true);
    try {
      await apiRequest("/usuario/foto", {
        method: "DELETE",
      });
      setErroFoto(false);
      await recarregarUsuario();
      mostrarAlerta("Foto removida.", "sucesso", 3000);
    } catch (erro) {
      const msg =
        erro instanceof ApiError ? erro.message : "Erro ao remover a foto.";
      mostrarAlerta(msg, "erro", 4500);
    } finally {
      setEnviandoFoto(false);
    }
  }

  async function aoAlternarFavoritoCard(ponto: Ponto) {
    const agoraSalvo = await alternarFavorito(Number(ponto.id));
    if (agoraSalvo) {
      setFavoritos((atual) =>
        atual.some((p) => Number(p.id) === Number(ponto.id))
          ? atual
          : [ponto, ...atual],
      );
    } else {
      setFavoritos((atual) =>
        atual.filter((p) => Number(p.id) !== Number(ponto.id)),
      );
    }
  }

  function iniciarEdicaoAvaliacao(av: AvaliacaoUsuario) {
    setEditandoAv(av);
    setNotaEdicao(Number(av.nota) || 0);
    const tagsAtuais = av.tags
      ? av.tags
          .split(",")
          .map((t) => t.trim())
          .filter((t): t is TagAvaliacao =>
            (TAGS_AVALIACAO as readonly string[]).includes(t),
          )
      : [];
    setTagsEdicao(tagsAtuais);
  }

  async function salvarEdicaoAvaliacao(evento: React.FormEvent) {
    evento.preventDefault();
    if (!editandoAv) return;
    if (notaEdicao < 1 || notaEdicao > 5) {
      mostrarAlerta("Selecione uma nota de 1 a 5 estrelas.", "erro");
      return;
    }

    setSalvandoAv(true);
    try {
      await apiRequest(`/usuario/avaliacoes/${editandoAv.id}`, {
        method: "PUT",
        body: { nota: notaEdicao, tags: tagsEdicao },
      });
      setAvaliacoes((atual) =>
        atual.map((item) =>
          item.id === editandoAv.id
            ? {
                ...item,
                nota: notaEdicao,
                tags: tagsEdicao.join(", "),
              }
            : item,
        ),
      );
      setEditandoAv(null);
      mostrarAlerta("Avaliação atualizada com sucesso!", "sucesso", 3000);
    } catch (erro) {
      const msg =
        erro instanceof ApiError
          ? erro.message
          : "Não foi possível atualizar a avaliação.";
      mostrarAlerta(msg, "erro", 4500);
    } finally {
      setSalvandoAv(false);
    }
  }

  async function excluirAvaliacao(id: number) {
    setExcluindoAvaliacao(true);
    try {
      await apiRequest(`/usuario/avaliacoes/${id}`, {
        method: "DELETE",
      });
      setAvaliacoes((atual) => atual.filter((item) => item.id !== id));
      mostrarAlerta("Avaliação excluída.", "sucesso", 2800);
    } catch (erro) {
      const msg =
        erro instanceof ApiError
          ? erro.message
          : "Erro ao excluir a avaliação.";
      mostrarAlerta(msg, "erro", 4500);
    } finally {
      setExcluindoAvaliacao(false);
      setAvaliacaoParaExcluir(null);
    }
  }

  async function confirmarExclusaoConta(evento: React.FormEvent) {
    evento.preventDefault();

    if (textoConfirmacao.trim() !== "EXCLUIR") {
      mostrarAlerta('Digite "EXCLUIR" em maiúsculas para confirmar.', "erro");
      return;
    }

    if (!semSenha && !senhaExclusao) {
      mostrarAlerta("Informe sua senha atual para excluir a conta.", "erro");
      return;
    }

    if (semSenha && !emailExclusao.trim()) {
      mostrarAlerta("Digite o e-mail da sua conta para confirmar.", "erro");
      return;
    }

    setExcluindoConta(true);
    try {
      const resp = await apiRequest<{ mensagem?: string }>("/usuario", {
        method: "DELETE",
        body: {
          confirmacao: textoConfirmacao.trim(),
          ...(semSenha
            ? { emailConfirmacao: emailExclusao.trim().toLowerCase() }
            : { senha: senhaExclusao }),
        },
      });

      await sair({ silencioso: true });
      mostrarAlerta(
        resp.mensagem || "Sua conta foi excluída permanentemente.",
        "sucesso",
        4500,
      );
      router.replace("/");
    } catch (erro) {
      const msg =
        erro instanceof ApiError
          ? erro.message
          : "Não foi possível excluir a conta agora.";
      mostrarAlerta(msg, "erro", 5500);
    } finally {
      setExcluindoConta(false);
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 items-start gap-7 px-4 py-8 sm:px-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <ConfirmDialog
        aberto={avaliacaoParaExcluir !== null}
        titulo="Excluir avaliação?"
        descricao="Essa ação não pode ser desfeita."
        textoConfirmar="Excluir"
        perigoso
        carregando={excluindoAvaliacao}
        onCancelar={() => setAvaliacaoParaExcluir(null)}
        onConfirmar={() => {
          if (avaliacaoParaExcluir !== null) {
            void excluirAvaliacao(avaliacaoParaExcluir);
          }
        }}
      />
      {/* Barra Lateral Esquerda (idêntica ao perfil original) */}
      <aside
        aria-label="Resumo do perfil"
        className="flex flex-col gap-5 rounded-2xl border border-line bg-surface p-6 shadow-sm lg:sticky lg:top-24"
      >
        <div className="flex flex-col items-center gap-2.5">
          <div className="relative h-[120px] w-[120px]">
            <Image
              src={fotoSrc}
              alt="Sua foto de perfil"
              fill
              sizes="120px"
              onError={() => setErroFoto(true)}
              className="rounded-full border-2 border-line bg-subtle object-cover"
            />
            {!somenteGoogle && (
              <button
                type="button"
                disabled={enviandoFoto}
                onClick={() => inputFotoRef.current?.click()}
                title="Alterar foto de perfil"
                aria-label="Alterar foto de perfil"
                className="absolute right-0.5 bottom-0.5 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-md transition-colors hover:border-accent hover:text-accent disabled:opacity-60"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              </button>
            )}
          </div>

          {!somenteGoogle && usuario.foto_url && (
            <button
              type="button"
              disabled={enviandoFoto}
              onClick={() => void removerFoto()}
              className="rounded-md px-2 py-0.5 text-xs font-medium text-[var(--danger)] transition-colors hover:bg-[var(--danger-soft)]"
            >
              Remover foto
            </button>
          )}

          <input
            ref={inputFotoRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={enviarFoto}
            className="hidden"
          />
        </div>

        <div className="space-y-1.5 text-center lg:text-left">
          <h1 className="font-display text-xl font-bold leading-snug text-ink break-words">
            {usuario.nome}
          </h1>
          <div className="flex flex-wrap justify-center gap-1.5 pt-1 lg:justify-start">
            <span className="rounded-full border border-line bg-page px-2.5 py-0.5 text-[11px] font-semibold text-ink-secondary">
              Membro
            </span>
            {usuario.tem_google && (
              <span className="rounded-full border border-accent bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                Google
              </span>
            )}
            {ehAdmin && (
              <span className="rounded-full border border-[var(--success)] bg-[var(--success-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--success)]">
                Admin
              </span>
            )}
          </div>
        </div>

        <ul className="border-t border-line pt-4 text-xs text-ink-secondary">
          <li className="flex items-center gap-2.5">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0 text-ink-muted"
            >
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            <span className="truncate">{usuario.email}</span>
          </li>
        </ul>

        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={irParaEditarPerfil}
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-line bg-page px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            Editar perfil
          </button>

          {ehAdmin && (
            <Link
              href="/admin"
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast transition-colors hover:bg-accent-hover"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="7" height="9" x="3" y="3" rx="1" />
                <rect width="7" height="5" x="14" y="3" rx="1" />
                <rect width="7" height="9" x="14" y="12" rx="1" />
                <rect width="7" height="5" x="3" y="16" rx="1" />
              </svg>
              Painel Admin
            </Link>
          )}

          <button
            type="button"
            onClick={async () => {
              await sair();
              router.push("/");
            }}
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-transparent px-4 py-2 text-xs font-semibold text-ink-muted transition-colors hover:border-[var(--danger)]/40 hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" x2="9" y1="12" y2="12" />
            </svg>
            Sair da conta
          </button>
        </div>
      </aside>

      {/* Área Principal Direita */}
      <section aria-label="Conteúdo do perfil" className="min-w-0 space-y-6">
        {/* Navegação de 4 abas (idêntica ao perfil original) */}
        <nav
          role="tablist"
          aria-label="Seções do perfil"
          className="no-scrollbar flex gap-2 overflow-x-auto border-b border-line pb-3"
        >
          {(
            [
              { id: "visao-geral", rotulo: "Visão Geral" },
              {
                id: "favoritos",
                rotulo: "Locais Salvos",
                badge: favoritos.length,
              },
              {
                id: "avaliacoes",
                rotulo: "Minhas Avaliações",
                badge: avaliacoes.length,
              },
              { id: "configuracoes", rotulo: "Configurações" },
            ] as { id: AbaPerfil; rotulo: string; badge?: number }[]
          ).map((tab) => {
            const ativa = abaAtiva === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={ativa}
                onClick={() => setAbaAtiva(tab.id)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  ativa
                    ? "bg-accent text-accent-contrast"
                    : "border border-line bg-surface text-ink-secondary hover:border-accent hover:text-ink"
                }`}
              >
                <span>{tab.rotulo}</span>
                {typeof tab.badge === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      ativa
                        ? "bg-white/20 text-white"
                        : "bg-subtle text-ink-muted"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* PAINEL 1: VISÃO GERAL */}
        {abaAtiva === "visao-geral" && (
          <div className="space-y-8">
            {/* 3 Métricas */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <article className="card-moderno flex flex-col rounded-2xl border border-line bg-surface p-5">
                <span className="text-xs font-semibold text-ink-muted">
                  Locais no Guia
                </span>
                <strong className="mt-1.5 font-display text-3xl font-bold text-ink">
                  {carregandoDados ? "—" : pontosGuia.length}
                </strong>
                <span className="mt-1 text-xs text-ink-muted">
                  {carregandoDados
                    ? "Carregando categorias..."
                    : `${totalCategorias} categorias disponíveis`}
                </span>
              </article>

              <article className="card-moderno flex flex-col rounded-2xl border border-line bg-surface p-5">
                <span className="text-xs font-semibold text-ink-muted">
                  Locais Salvos
                </span>
                <strong className="mt-1.5 font-display text-3xl font-bold text-ink">
                  {favoritos.length}
                </strong>
                <span className="mt-1 text-xs text-ink-muted">
                  Favoritos na sua conta
                </span>
              </article>

              <article className="card-moderno flex flex-col rounded-2xl border border-line bg-surface p-5">
                <span className="text-xs font-semibold text-ink-muted">
                  Avaliações Feitas
                </span>
                <strong className="mt-1.5 font-display text-3xl font-bold text-ink">
                  {avaliacoes.length}
                </strong>
                <span className="mt-1 text-xs text-ink-muted">
                  Suas opiniões sobre a cidade
                </span>
              </article>
            </div>

            {/* Explorar Guia Assis (3 atalhos) */}
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-ink">
                  Explorar Guia Assis
                </h2>
                <p className="text-xs text-ink-muted">
                  Atalhos rápidos para navegar pela cidade
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <Link
                  href="/mapa"
                  className="card-moderno group flex items-center gap-3.5 rounded-2xl border border-line bg-surface p-4 hover:border-accent"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                      <line x1="9" x2="9" y1="3" y2="18" />
                      <line x1="15" x2="15" y1="6" y2="21" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-ink group-hover:text-accent">
                      Mapa Interativo
                    </h3>
                    <p className="text-xs text-ink-muted">
                      Filtre restaurantes, farmácias e pontos de interesse
                    </p>
                  </div>
                </Link>

                <Link
                  href="/servicos"
                  className="card-moderno group flex items-center gap-3.5 rounded-2xl border border-line bg-surface p-4 hover:border-accent"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-ink group-hover:text-accent">
                      Guia de Serviços
                    </h3>
                    <p className="text-xs text-ink-muted">
                      Veja avaliações reais e contribua com sua opinião
                    </p>
                  </div>
                </Link>

                <Link
                  href="/historia"
                  className="card-moderno group flex items-center gap-3.5 rounded-2xl border border-line bg-surface p-4 hover:border-accent"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/12 text-violet-600">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-ink group-hover:text-accent">
                      História da Cidade
                    </h3>
                    <p className="text-xs text-ink-muted">
                      Conheça a origem e evolução de Assis Chateaubriand
                    </p>
                  </div>
                </Link>
              </div>
            </div>

            {/* Destaques bem avaliados */}
            <div className="space-y-4">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-ink">
                    Destaques bem avaliados
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Locais populares no Guia Assis para salvar ou avaliar
                  </p>
                </div>
                <Link
                  href="/servicos"
                  className="shrink-0 text-xs font-semibold text-accent hover:underline"
                >
                  Ver todos
                </Link>
              </div>

              {carregandoDados ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-56 animate-pulse rounded-2xl border border-line bg-surface"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {destaquesLocais.map((ponto) => {
                    const salvo = favoritosIds.has(Number(ponto.id));
                    return (
                      <article
                        key={ponto.id}
                        className="card-moderno group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface hover:border-accent/60"
                      >
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-subtle">
                          <Image
                            src={urlImagemPonto(ponto.imagem)}
                            alt={ponto.nome}
                            fill
                            sizes="(max-width: 640px) 100vw, 380px"
                            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                          <span className="absolute top-2.5 left-2.5 rounded-lg bg-surface/92 px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                            {ponto.categoria_nome}
                          </span>
                          <button
                            type="button"
                            onClick={() => void aoAlternarFavoritoCard(ponto)}
                            aria-pressed={salvo}
                            aria-label={
                              salvo
                                ? `Remover ${ponto.nome} dos salvos`
                                : `Salvar ${ponto.nome}`
                            }
                            className={`absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full border text-xs transition-colors ${
                              salvo
                                ? "border-rose-500 bg-rose-600 text-white"
                                : "border-line bg-surface/90 text-ink hover:text-accent"
                            }`}
                          >
                            {salvo ? "♥" : "♡"}
                          </button>
                        </div>
                        <div className="flex flex-1 flex-col p-4">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="truncate text-sm font-bold text-ink">
                              {ponto.nome}
                            </h3>
                            <span className="shrink-0 text-xs font-bold text-ink">
                              <span className="text-amber-500">★</span>{" "}
                              {(Number(ponto.media_nota) || 0).toFixed(1)}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-xs text-ink-muted">
                            {ponto.endereco}
                          </p>
                          <div className="mt-3 flex gap-2 border-t border-line pt-3">
                            <Link
                              href={`/servicos/${ponto.id}`}
                              className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
                            >
                              Ver e avaliar
                            </Link>
                            <Link
                              href={`/mapa?ponto=${ponto.id}`}
                              className="rounded-lg border border-line bg-page px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent"
                            >
                              No mapa
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* PAINEL 2: LOCAIS SALVOS */}
        {abaAtiva === "favoritos" && (
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-lg font-bold text-ink">Locais Salvos</h2>
                <p className="text-xs text-ink-muted">
                  Seus pontos favoritos de Assis Chateaubriand em um só lugar
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  value={buscaFavoritos}
                  onChange={(e) => setBuscaFavoritos(e.target.value)}
                  placeholder="Filtrar salvos..."
                  aria-label="Filtrar locais salvos"
                  className="min-w-[180px] flex-1 rounded-xl border border-line bg-surface px-3.5 py-2 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:flex-none sm:text-xs"
                />
                <Link
                  href="/servicos"
                  className="rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                >
                  Explorar guia
                </Link>
              </div>
            </div>

            {carregandoDados ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-56 animate-pulse rounded-2xl border border-line bg-surface"
                  />
                ))}
              </div>
            ) : favoritosFiltrados.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface p-10 text-center">
                <h3 className="text-base font-bold text-ink">
                  {buscaFavoritos
                    ? "Nenhum local salvo encontrado"
                    : "Nenhum local salvo ainda"}
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-ink-secondary">
                  {buscaFavoritos
                    ? "Tente buscar por outro termo ou limpar o filtro."
                    : "Toque no ícone de salvar nos cards do Guia de Serviços, do Mapa ou dos destaques da Visão Geral para montar sua lista pessoal da cidade."}
                </p>
                <div className="mt-4">
                  {buscaFavoritos ? (
                    <button
                      type="button"
                      onClick={() => setBuscaFavoritos("")}
                      className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast"
                    >
                      Limpar filtro
                    </button>
                  ) : (
                    <Link
                      href="/servicos"
                      className="inline-flex rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
                    >
                      Explorar locais
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {favoritosFiltrados.map((ponto) => (
                  <article
                    key={ponto.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface"
                  >
                    <div className="relative aspect-[16/9] w-full bg-subtle">
                      <Image
                        src={urlImagemPonto(ponto.imagem)}
                        alt={ponto.nome}
                        fill
                        sizes="(max-width: 640px) 100vw, 380px"
                        className="object-cover"
                      />
                      <span className="absolute top-2.5 left-2.5 rounded-lg bg-surface/92 px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                        {ponto.categoria_nome}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate text-sm font-bold text-ink">
                          {ponto.nome}
                        </h3>
                        <span className="shrink-0 text-xs font-bold text-ink">
                          <span className="text-amber-500">★</span>{" "}
                          {(Number(ponto.media_nota) || 0).toFixed(1)}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-ink-muted">
                        {ponto.endereco}
                      </p>

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                        <div className="flex gap-2">
                          <Link
                            href={`/servicos/${ponto.id}`}
                            className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
                          >
                            Ver local
                          </Link>
                          <Link
                            href={`/mapa?ponto=${ponto.id}`}
                            className="rounded-lg border border-line bg-page px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent"
                          >
                            No mapa
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => void aoAlternarFavoritoCard(ponto)}
                          className="text-xs font-semibold text-[var(--danger)] hover:underline"
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PAINEL 3: MINHAS AVALIAÇÕES */}
        {abaAtiva === "avaliacoes" && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-ink">Minhas Avaliações</h2>
              <p className="text-xs text-ink-muted">
                Veja, edite ou exclua as avaliações que você fez nos locais da
                cidade
              </p>
            </div>

            {carregandoDados ? (
              <div className="space-y-3">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-28 animate-pulse rounded-2xl border border-line bg-surface"
                  />
                ))}
              </div>
            ) : avaliacoes.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface p-10 text-center">
                <h3 className="text-base font-bold text-ink">
                  Você ainda não avaliou nenhum local
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-xs text-ink-secondary">
                  Abra um local no Guia de Serviços e deixe sua nota para ajudar
                  outros moradores e visitantes.
                </p>
                <Link
                  href="/servicos"
                  className="mt-4 inline-flex rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
                >
                  Avaliar um local
                </Link>
              </div>
            ) : (
              avaliacoes.map((av) => {
                const emEdicao = editandoAv?.id === av.id;
                const tagsLista = av.tags
                  ? av.tags
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean)
                  : [];

                return (
                  <article
                    key={av.id}
                    className="rounded-2xl border border-line bg-surface p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-start gap-3.5">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-subtle">
                          <Image
                            src={urlImagemPonto(av.ponto_imagem)}
                            alt={av.ponto_nome}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-semibold text-accent">
                            {av.categoria_nome}
                          </span>
                          <h3 className="text-sm font-bold text-ink">
                            <Link
                              href={`/servicos/${av.id_ponto}`}
                              className="hover:text-accent hover:underline"
                            >
                              {av.ponto_nome}
                            </Link>
                          </h3>
                          <p className="text-xs text-ink-muted">
                            {av.ponto_endereco}
                          </p>
                        </div>
                      </div>

                      {!emEdicao && (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-subtle px-2.5 py-1 text-sm text-amber-500">
                            {"★".repeat(Number(av.nota) || 0)}
                            <span className="text-line-strong">
                              {"☆".repeat(
                                Math.max(0, 5 - (Number(av.nota) || 0)),
                              )}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => iniciarEdicaoAvaliacao(av)}
                            className="rounded-lg border border-line bg-page px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => setAvaliacaoParaExcluir(av.id)}
                            className="rounded-lg border border-line bg-page px-3 py-1.5 text-xs font-semibold text-[var(--danger)] hover:border-[var(--danger)]"
                          >
                            Excluir
                          </button>
                        </div>
                      )}
                    </div>

                    {!emEdicao ? (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {tagsLista.length > 0 ? (
                          tagsLista.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent"
                            >
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-ink-muted">
                            Sem tags adicionais
                          </span>
                        )}
                      </div>
                    ) : (
                      <form
                        onSubmit={salvarEdicaoAvaliacao}
                        className="mt-4 space-y-4 border-t border-line pt-4"
                      >
                        <div>
                          <span className="block text-xs font-semibold text-ink">
                            Nova nota
                          </span>
                          <div className="mt-1.5 flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((estrela) => (
                              <button
                                key={estrela}
                                type="button"
                                onClick={() => setNotaEdicao(estrela)}
                                aria-label={`${estrela} estrelas`}
                                className={`p-1 text-3xl leading-none ${
                                  estrela <= notaEdicao
                                    ? "text-amber-500"
                                    : "text-line-strong"
                                }`}
                              >
                                ★
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="block text-xs font-semibold text-ink">
                            Tags (opcional)
                          </span>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {TAGS_AVALIACAO.map((tag) => {
                              const ativa = tagsEdicao.includes(tag);
                              return (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() =>
                                    setTagsEdicao((atual) =>
                                      atual.includes(tag)
                                        ? atual.filter((t) => t !== tag)
                                        : [...atual, tag],
                                    )
                                  }
                                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                                    ativa
                                      ? "border-accent bg-accent text-accent-contrast"
                                      : "border-line bg-page text-ink-secondary"
                                  }`}
                                >
                                  {tag}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="submit"
                            disabled={salvandoAv}
                            className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast hover:bg-accent-hover disabled:opacity-60"
                          >
                            {salvandoAv ? "Salvando..." : "Salvar alterações"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditandoAv(null)}
                            className="rounded-xl border border-line bg-page px-4 py-2 text-xs font-semibold text-ink"
                          >
                            Cancelar
                          </button>
                        </div>
                      </form>
                    )}
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* PAINEL 4: CONFIGURAÇÕES (4 cards na ordem original) */}
        {abaAtiva === "configuracoes" && (
          <div className="space-y-5">
            {/* Card 1: Dados Pessoais */}
            <article className="rounded-2xl border border-line bg-surface p-6">
              <h2 className="text-base font-bold text-ink">Dados Pessoais</h2>
              <p className="mt-1 text-xs text-ink-muted">
                Atualize seu nome de exibição vinculado à sua conta no Guia
                Assis.
              </p>

              <form onSubmit={salvarNome} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="nomeEditar"
                      className="mb-1.5 block text-xs font-semibold text-ink"
                    >
                      Nome completo
                    </label>
                    <input
                      ref={inputNomeRef}
                      id="nomeEditar"
                      type="text"
                      required
                      maxLength={150}
                      value={nomeEditar}
                      onChange={(e) => setNomeEditar(e.target.value)}
                      placeholder="Digite seu nome e sobrenome"
                      className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
                    />
                    <p className="mt-1 text-[11px] text-ink-muted">
                      Informe pelo menos nome e sobrenome.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="emailEditar"
                      className="mb-1.5 block text-xs font-semibold text-ink"
                    >
                      E-mail da conta
                    </label>
                    <input
                      id="emailEditar"
                      type="email"
                      value={usuario.email}
                      disabled
                      className="w-full cursor-not-allowed rounded-xl border border-line bg-subtle px-3.5 py-2.5 text-base text-ink-muted sm:text-sm"
                    />
                    <p className="mt-1 text-[11px] text-ink-muted">
                      O e-mail é utilizado para identificação e não pode ser
                      alterado aqui.
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={salvandoNome}
                  className="rounded-xl bg-accent px-5 py-2.5 text-xs font-semibold text-accent-contrast hover:bg-accent-hover disabled:opacity-60"
                >
                  {salvandoNome ? "Salvando..." : "Salvar alterações"}
                </button>
              </form>
            </article>

            {/* Card 2: Foto de Perfil */}
            <article className="rounded-2xl border border-line bg-surface p-6">
              <h2 className="text-base font-bold text-ink">Foto de Perfil</h2>
              <p className="mt-1 text-xs text-ink-muted">
                Formatos aceitos: JPEG, PNG ou WebP com até 5 MB.
              </p>

              {somenteGoogle ? (
                <p className="mt-3 rounded-xl border border-line bg-page p-3.5 text-xs text-ink-secondary">
                  Sua conta está conectada via Google. A foto de perfil é
                  sincronizada diretamente com sua conta Google.
                </p>
              ) : (
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={enviandoFoto}
                    onClick={() => inputFotoRef.current?.click()}
                    className="rounded-xl border border-line bg-page px-4 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent disabled:opacity-60"
                  >
                    {enviandoFoto ? "Enviando..." : "Enviar nova foto"}
                  </button>
                  {usuario.foto_url && (
                    <button
                      type="button"
                      disabled={enviandoFoto}
                      onClick={() => void removerFoto()}
                      className="rounded-xl border border-[var(--danger)]/50 bg-page px-4 py-2 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                    >
                      Remover foto atual
                    </button>
                  )}
                </div>
              )}
            </article>

            {/* Card 3: Segurança e Sessão */}
            <article className="rounded-2xl border border-line bg-surface p-6">
              <h2 className="text-base font-bold text-ink">
                Segurança e Sessão
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                {semSenha
                  ? "Autenticado com sua conta Google."
                  : usuario.tem_google
                    ? "Autenticado com e-mail, senha e conta Google vinculada."
                    : "Autenticado com e-mail e senha."}
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                {!semSenha && (
                  <Link
                    href="/recuperar-senha"
                    onClick={() =>
                      window.sessionStorage.setItem(
                        "emailRecuperacao",
                        usuario.email,
                      )
                    }
                    className="rounded-xl border border-line bg-page px-4 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
                  >
                    Alterar ou redefinir senha
                  </Link>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    await sair();
                    router.push("/");
                  }}
                  className="rounded-xl border border-[var(--danger)]/50 bg-page px-4 py-2 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                >
                  Encerrar sessão
                </button>
              </div>
            </article>

            {/* Card 4: Zona de Perigo */}
            <article className="rounded-2xl border border-[var(--danger)]/45 bg-surface p-6">
              <h2 className="flex items-center gap-2 text-base font-bold text-[var(--danger)]">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
                  <line x1="12" x2="12" y1="9" y2="13" />
                  <line x1="12" x2="12.01" y1="17" y2="17" />
                </svg>
                Zona de perigo
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Excluir sua conta é uma ação{" "}
                <strong className="text-ink">permanente e irreversível</strong>.
                Ao excluir, você perde:
              </p>

              <ul className="mt-2.5 list-disc space-y-1 pl-5 text-xs text-ink-secondary">
                <li>Seus dados pessoais (nome e e-mail)</li>
                <li>Sua foto de perfil</li>
                <li>Todos os seus locais salvos</li>
                <li>
                  Todas as suas avaliações, que somem também das páginas dos
                  locais
                </li>
              </ul>

              {!abrirExclusao ? (
                <button
                  type="button"
                  onClick={() => setAbrirExclusao(true)}
                  className="mt-4 rounded-xl border border-[var(--danger)] bg-page px-4 py-2 text-xs font-semibold text-[var(--danger)] transition-colors hover:bg-[var(--danger)] hover:text-white"
                >
                  Excluir minha conta
                </button>
              ) : (
                <form
                  onSubmit={confirmarExclusaoConta}
                  className="mt-4 space-y-3 border-t border-line pt-4"
                >
                  <div>
                    <label
                      htmlFor="confirmacao-excluir"
                      className="mb-1 block text-xs font-semibold text-ink"
                    >
                      Digite <strong>EXCLUIR</strong> para confirmar
                    </label>
                    <input
                      id="confirmacao-excluir"
                      type="text"
                      required
                      value={textoConfirmacao}
                      onChange={(e) => setTextoConfirmacao(e.target.value)}
                      placeholder="EXCLUIR"
                      className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink focus:border-[var(--danger)] focus:outline-none sm:text-sm"
                    />
                  </div>

                  {semSenha ? (
                    <div>
                      <label
                        htmlFor="email-confirmacao-excluir"
                        className="mb-1 block text-xs font-semibold text-ink"
                      >
                        Confirme seu e-mail ({usuario.email})
                      </label>
                      <input
                        id="email-confirmacao-excluir"
                        type="email"
                        required
                        value={emailExclusao}
                        onChange={(e) => setEmailExclusao(e.target.value)}
                        placeholder={usuario.email}
                        className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink focus:border-[var(--danger)] focus:outline-none sm:text-sm"
                      />
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="senha-confirmacao-excluir"
                        className="mb-1 block text-xs font-semibold text-ink"
                      >
                        Digite sua senha atual
                      </label>
                      <input
                        id="senha-confirmacao-excluir"
                        type="password"
                        required
                        maxLength={72}
                        value={senhaExclusao}
                        onChange={(e) => setSenhaExclusao(e.target.value)}
                        placeholder="Sua senha atual"
                        className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink focus:border-[var(--danger)] focus:outline-none sm:text-sm"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={excluindoConta}
                      className="rounded-xl bg-[var(--danger)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                    >
                      {excluindoConta
                        ? "Excluindo conta..."
                        : "Confirmar exclusão permanente"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAbrirExclusao(false);
                        setTextoConfirmacao("");
                        setSenhaExclusao("");
                        setEmailExclusao("");
                      }}
                      className="rounded-xl border border-line bg-page px-4 py-2 text-xs font-semibold text-ink"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
            </article>
          </div>
        )}
      </section>
    </div>
  );
}
