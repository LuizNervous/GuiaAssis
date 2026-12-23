"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { ApiError, enviarSugestaoPonto } from "@/lib/api";
import {
  BAIRROS_ASSIS_SUGERIDOS,
  EMAIL_COLABORACAO,
  montarTextoSugestao,
  sugerirSubcategoriasParaCategoria,
  textoOpcionalLimpo,
} from "@/lib/pontoUtils";
import type { PayloadSugestaoPonto, Ponto, TipoSugestaoPonto } from "@/types";

interface ModalSugestaoPontoProps {
  aberto: boolean;
  tipo: TipoSugestaoPonto;
  ponto?: Ponto;
  categoriasDisponiveis?: string[];
  aoFechar: () => void;
}

interface ErroCampo {
  campoId: string;
  mensagem: string;
}

const CATEGORIAS_PADRAO = [
  "Gastronomia",
  "Farmácia",
  "Hospital",
  "Posto de Saúde",
  "Supermercados",
  "Comércio",
  "Educação",
  "Órgãos Públicos",
  "Bancos e Cooperativas",
  "Hospedagem",
  "Igrejas",
  "Esporte e Lazer",
  "Cultura e Eventos",
  "Turismo",
  "Posto",
  "Mobilidade",
];

export function ModalSugestaoPonto(props: ModalSugestaoPontoProps) {
  if (!props.aberto) return null;
  const chaveInstancia = `${props.tipo}-${props.ponto?.id ?? "novo"}`;
  return <ConteudoModalSugestao key={chaveInstancia} {...props} />;
}

function ConteudoModalSugestao({
  tipo,
  ponto,
  categoriasDisponiveis,
  aoFechar,
}: ModalSugestaoPontoProps) {
  const { usuario } = useAuth();
  const { mostrarAlerta } = useToast();
  const idBase = useId();

  const tituloId = `${idBase}-titulo`;
  const descId = `${idBase}-desc`;
  const formId = `${idBase}-form`;
  const resumoErrosRef = useRef<HTMLDivElement | null>(null);
  const primeiroInputRef = useRef<HTMLInputElement | null>(null);
  const gatilhoAnteriorRef = useRef<HTMLElement | null>(null);

  const ehCorrecao = tipo === "correcao" && Boolean(ponto);

  const [nome, setNome] = useState(() =>
    ehCorrecao && ponto ? ponto.nome : "",
  );
  const [categoria, setCategoria] = useState(() =>
    ehCorrecao && ponto ? ponto.categoria_nome || "" : "",
  );
  const [subcategoria, setSubcategoria] = useState(() =>
    ehCorrecao && ponto ? ponto.subcategoria || "" : "",
  );
  const [bairro, setBairro] = useState(() =>
    ehCorrecao && ponto ? ponto.bairro || "" : "",
  );
  const [endereco, setEndereco] = useState(() =>
    ehCorrecao && ponto ? ponto.endereco || "" : "",
  );
  const [telefone, setTelefone] = useState(() =>
    ehCorrecao && ponto ? ponto.telefone || "" : "",
  );
  const [whatsapp, setWhatsapp] = useState(() =>
    ehCorrecao && ponto ? ponto.whatsapp || "" : "",
  );
  const [horario, setHorario] = useState(() =>
    ehCorrecao && ponto ? ponto.horario_funcionamento || "" : "",
  );
  const [siteOuInstagram, setSiteOuInstagram] = useState(() =>
    ehCorrecao && ponto ? ponto.site_ou_instagram || "" : "",
  );
  const [mensagem, setMensagem] = useState("");
  const [nomeContato, setNomeContato] = useState(() => usuario?.nome || "");
  const [emailContato, setEmailContato] = useState(() => usuario?.email || "");

  const [erros, setErros] = useState<ErroCampo[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [estadoEnvio, setEstadoEnvio] = useState<
    | { modo: "idle" }
    | { modo: "api_sucesso"; mensagemServidor: string }
    | {
        modo: "fallback_email";
        assunto: string;
        corpo: string;
        mailtoHref: string;
      }
  >({ modo: "idle" });

  const listaCategorias = useMemo(() => {
    const base =
      categoriasDisponiveis && categoriasDisponiveis.length > 0
        ? categoriasDisponiveis
        : CATEGORIAS_PADRAO;
    const unicas = Array.from(new Set(base.filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, "pt-BR"),
    );
    return unicas;
  }, [categoriasDisponiveis]);

  const sugestoesSubcategoria = useMemo(
    () => sugerirSubcategoriasParaCategoria(categoria),
    [categoria],
  );

  // Gerencia foco, scroll do body e fechamento por Escape
  useEffect(() => {
    gatilhoAnteriorRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const scrollAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timerFoco = window.setTimeout(() => {
      primeiroInputRef.current?.focus();
    }, 30);

    function aoTeclar(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        aoFechar();
      }
    }

    window.addEventListener("keydown", aoTeclar);

    return () => {
      window.clearTimeout(timerFoco);
      window.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = scrollAnterior;
      gatilhoAnteriorRef.current?.focus?.();
    };
  }, [aoFechar]);

  const erroPorCampo = (campoId: string) =>
    erros.find((e) => e.campoId === campoId)?.mensagem;

  const idNome = `${idBase}-nome`;
  const idCategoria = `${idBase}-categoria`;
  const idSubcategoria = `${idBase}-subcategoria`;
  const idBairro = `${idBase}-bairro`;
  const idEndereco = `${idBase}-endereco`;
  const idTelefone = `${idBase}-telefone`;
  const idWhatsapp = `${idBase}-whatsapp`;
  const idHorario = `${idBase}-horario`;
  const idSite = `${idBase}-site`;
  const idMensagem = `${idBase}-mensagem`;
  const idNomeContato = `${idBase}-nome-contato`;
  const idEmailContato = `${idBase}-email-contato`;
  const idListBairros = `${idBase}-lista-bairros`;
  const idListSubcats = `${idBase}-lista-subcats`;

  function validarFormulario(): ErroCampo[] {
    const lista: ErroCampo[] = [];
    if (nome.trim().length < 2) {
      lista.push({
        campoId: idNome,
        mensagem: "Informe o nome do local (mínimo de 2 caracteres).",
      });
    }
    if (!ehCorrecao && endereco.trim().length < 4) {
      lista.push({
        campoId: idEndereco,
        mensagem: "Informe o endereço ou referência de localização.",
      });
    }
    if (ehCorrecao && mensagem.trim().length < 6) {
      lista.push({
        campoId: idMensagem,
        mensagem:
          "Descreva brevemente o que precisa ser corrigido ou atualizado.",
      });
    }
    if (
      emailContato.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailContato.trim())
    ) {
      lista.push({
        campoId: idEmailContato,
        mensagem: "Digite um endereço de e-mail válido ou deixe em branco.",
      });
    }
    return lista;
  }

  async function aoEnviar(evento: React.FormEvent) {
    evento.preventDefault();

    const listaErros = validarFormulario();
    if (listaErros.length > 0) {
      setErros(listaErros);
      window.setTimeout(() => {
        resumoErrosRef.current?.focus();
      }, 20);
      return;
    }

    setErros([]);

    const payload: PayloadSugestaoPonto = {
      tipo,
      id_ponto: ehCorrecao && ponto ? ponto.id : null,
      nome: nome.trim(),
      categoria_sugerida: textoOpcionalLimpo(categoria),
      subcategoria: textoOpcionalLimpo(subcategoria),
      bairro: textoOpcionalLimpo(bairro),
      endereco: textoOpcionalLimpo(endereco),
      descricao: null,
      telefone: textoOpcionalLimpo(telefone),
      whatsapp: textoOpcionalLimpo(whatsapp),
      horario_funcionamento: textoOpcionalLimpo(horario),
      site_ou_instagram: textoOpcionalLimpo(siteOuInstagram),
      mensagem: textoOpcionalLimpo(mensagem),
      nome_contato: textoOpcionalLimpo(nomeContato),
      email_contato: textoOpcionalLimpo(emailContato),
    };

    const dadosEmail = montarTextoSugestao(payload);

    setEnviando(true);
    try {
      const resp = await enviarSugestaoPonto(payload);
      const msgOk =
        resp?.mensagem ||
        "Sugestão enviada para a moderação do Guia Assis. Obrigado por colaborar!";
      setEstadoEnvio({ modo: "api_sucesso", mensagemServidor: msgOk });
      mostrarAlerta(msgOk, "sucesso", 4000);
    } catch (erro) {
      // Se a rota /sugestoes ainda não existir no backend (404/405/501) ou houver erro de rede,
      // ativa o fallback seguro via mailto:guia.assis.pr@gmail.com
      const rotaIndisponivel =
        !(erro instanceof ApiError) ||
        erro.status === 404 ||
        erro.status === 405 ||
        erro.status === 501 ||
        erro.status >= 500;

      if (rotaIndisponivel) {
        setEstadoEnvio({
          modo: "fallback_email",
          ...dadosEmail,
        });
        mostrarAlerta(
          "Preparamos sua sugestão pronta para envio por e-mail à equipe do Guia Assis.",
          "info",
          4200,
        );
      } else {
        const msg =
          erro instanceof ApiError
            ? erro.message
            : "Não foi possível enviar sua sugestão agora.";
        setErros([{ campoId: idNome, mensagem: msg }]);
        mostrarAlerta(msg, "erro", 4500);
      }
    } finally {
      setEnviando(false);
    }
  }

  async function copiarTextoSugestao(texto: string) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(texto);
        mostrarAlerta(
          "Texto da sugestão copiado! Cole no seu e-mail para enviar.",
          "sucesso",
          3200,
        );
        return;
      }
    } catch {
      // Ignora erro de permissão
    }
    mostrarAlerta(
      `Copie o texto abaixo e envie para ${EMAIL_COLABORACAO}.`,
      "info",
      4000,
    );
  }

  const conteudoModal = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={tituloId}
      aria-describedby={descId}
      onClick={aoFechar}
      className="fixed inset-0 z-[1100] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4 md:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="anim-card-in flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-b-0 border-line bg-surface shadow-2xl sm:max-h-[88dvh] sm:rounded-2xl sm:border-b"
      >
        {/* Cabeçalho fixo do modal */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line bg-surface px-4 py-3.5 sm:gap-4 sm:px-6 sm:py-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-bold text-accent">
                Colaboração da Comunidade
              </span>
              {ehCorrecao && ponto && (
                <span className="inline-flex items-center rounded-full border border-line bg-page px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">
                  Local #{ponto.id}
                </span>
              )}
            </div>
            <h2
              id={tituloId}
              className="mt-1.5 font-display text-base font-bold leading-snug text-ink sm:text-xl"
            >
              {ehCorrecao
                ? `Sugerir correção: ${ponto?.nome}`
                : "Sugerir novo local em Assis Chateaubriand"}
            </h2>
            <p id={descId} className="mt-0.5 text-xs text-ink-muted">
              {ehCorrecao
                ? "Atualize telefone, WhatsApp, horário, endereço ou avise se algo mudou."
                : "Sabe de um comércio, serviço público, igreja ou ponto turístico que falta no guia? Compartilhe com a gente."}
            </p>
          </div>

          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar janela de sugestão"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-line bg-page text-ink hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* Corpo rolável */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {estadoEnvio.modo === "api_sucesso" ? (
            <div className="space-y-4 rounded-2xl border border-line bg-page p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
              <div>
                <h3 className="text-base font-bold text-ink">
                  Recebemos sua contribuição!
                </h3>
                <p className="mt-1 text-sm text-ink-secondary">
                  {estadoEnvio.mensagemServidor}
                </p>
              </div>
              <button
                type="button"
                onClick={aoFechar}
                className="btn-moderno inline-flex min-h-[42px] items-center justify-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
              >
                Concluir
              </button>
            </div>
          ) : estadoEnvio.modo === "fallback_email" ? (
            <div className="space-y-4">
              <div
                role="status"
                className="rounded-xl border border-line bg-accent-soft/45 p-4 text-xs leading-relaxed text-ink"
              >
                <p className="font-bold text-ink">
                  Sua sugestão está pronta para envio por e-mail
                </p>
                <p className="mt-1 text-ink-secondary">
                  O envio direto pelo painel está temporariamente offline, mas
                  já montamos toda a ficha para enviar diretamente para{" "}
                  <strong className="text-ink">{EMAIL_COLABORACAO}</strong>.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <a
                  href={estadoEnvio.mailtoHref}
                  className="btn-moderno inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-4 w-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  Abrir aplicativo de e-mail
                </a>
                <button
                  type="button"
                  onClick={() =>
                    void copiarTextoSugestao(
                      `Para: ${EMAIL_COLABORACAO}\nAssunto: ${estadoEnvio.assunto}\n\n${estadoEnvio.corpo}`,
                    )
                  }
                  className="btn-sutil inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-line bg-page px-4 py-2.5 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
                >
                  Copiar texto
                </button>
              </div>

              <div className="rounded-xl border border-line bg-page p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Prévia da mensagem
                </p>
                <pre className="mt-2 max-h-52 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-ink-secondary">
                  {estadoEnvio.corpo}
                </pre>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEstadoEnvio({ modo: "idle" })}
                  className="btn-sutil rounded-xl border border-line bg-page px-4 py-2 text-xs font-semibold text-ink hover:border-accent"
                >
                  Voltar e editar
                </button>
                <button
                  type="button"
                  onClick={aoFechar}
                  className="btn-sutil rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
                >
                  Fechar
                </button>
              </div>
            </div>
          ) : (
            <form
              id={formId}
              onSubmit={aoEnviar}
              noValidate
              className="space-y-4"
            >
              {/* Sumário de erros focável (WCAG) */}
              {erros.length > 0 && (
                <div
                  ref={resumoErrosRef}
                  role="alert"
                  tabIndex={-1}
                  className="rounded-xl border border-danger/50 bg-danger-soft p-3.5 text-xs text-danger focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <p className="font-bold">
                    Corrija os seguintes campos antes de enviar:
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5">
                    {erros.map((err) => (
                      <li key={err.campoId}>
                        <a
                          href={`#${err.campoId}`}
                          className="underline hover:opacity-80"
                        >
                          {err.mensagem}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Campo principal de descrição da correção no topo quando for correção */}
              {ehCorrecao && (
                <div>
                  <label
                    htmlFor={idMensagem}
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    O que precisa ser corrigido ou atualizado? *
                  </label>
                  <textarea
                    id={idMensagem}
                    rows={3}
                    maxLength={800}
                    required
                    aria-invalid={Boolean(erroPorCampo(idMensagem))}
                    aria-describedby={
                      erroPorCampo(idMensagem)
                        ? `${idMensagem}-erro`
                        : undefined
                    }
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    placeholder="Ex.: O telefone mudou, o horário aos sábados é até 13h, ou o endereço atualizou..."
                    className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                  {erroPorCampo(idMensagem) && (
                    <p
                      id={`${idMensagem}-erro`}
                      className="mt-1 text-xs font-semibold text-danger"
                    >
                      {erroPorCampo(idMensagem)}
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor={idNome}
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Nome do local *
                  </label>
                  <input
                    ref={primeiroInputRef}
                    id={idNome}
                    type="text"
                    required
                    maxLength={100}
                    aria-invalid={Boolean(erroPorCampo(idNome))}
                    aria-describedby={
                      erroPorCampo(idNome) ? `${idNome}-erro` : undefined
                    }
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex.: Padaria Central, UBS Progresso..."
                    className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                  {erroPorCampo(idNome) && (
                    <p
                      id={`${idNome}-erro`}
                      className="mt-1 text-xs font-semibold text-danger"
                    >
                      {erroPorCampo(idNome)}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={idCategoria}
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Categoria
                  </label>
                  <select
                    id={idCategoria}
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
                  >
                    <option value="">Selecione (opcional)</option>
                    {listaCategorias.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value="Outra">Outra categoria</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={idSubcategoria}
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Subcategoria{" "}
                    <span className="font-normal text-ink-muted">(opcional)</span>
                  </label>
                  <input
                    id={idSubcategoria}
                    type="text"
                    list={idListSubcats}
                    maxLength={80}
                    value={subcategoria}
                    onChange={(e) => setSubcategoria(e.target.value)}
                    placeholder="Ex.: Pizzaria, Católica, Colégio Estadual"
                    className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                  <datalist id={idListSubcats}>
                    {sugestoesSubcategoria.map((sub) => (
                      <option key={sub} value={sub} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label
                    htmlFor={idBairro}
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Bairro ou Distrito{" "}
                    <span className="font-normal text-ink-muted">(opcional)</span>
                  </label>
                  <input
                    id={idBairro}
                    type="text"
                    list={idListBairros}
                    maxLength={80}
                    value={bairro}
                    onChange={(e) => setBairro(e.target.value)}
                    placeholder="Ex.: Centro, Jardim Progresso, Bragantina"
                    className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                  <datalist id={idListBairros}>
                    {BAIRROS_ASSIS_SUGERIDOS.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label
                    htmlFor={idEndereco}
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Endereço {!ehCorrecao && "*"}
                  </label>
                  <input
                    id={idEndereco}
                    type="text"
                    required={!ehCorrecao}
                    maxLength={255}
                    aria-invalid={Boolean(erroPorCampo(idEndereco))}
                    aria-describedby={
                      erroPorCampo(idEndereco)
                        ? `${idEndereco}-erro`
                        : undefined
                    }
                    value={endereco}
                    onChange={(e) => setEndereco(e.target.value)}
                    placeholder="Rua / Av., número ou ponto de referência"
                    className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                  {erroPorCampo(idEndereco) && (
                    <p
                      id={`${idEndereco}-erro`}
                      className="mt-1 text-xs font-semibold text-danger"
                    >
                      {erroPorCampo(idEndereco)}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={idTelefone}
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Telefone{" "}
                    <span className="font-normal text-ink-muted">(opcional)</span>
                  </label>
                  <input
                    id={idTelefone}
                    type="tel"
                    maxLength={30}
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="(44) 3528-0000"
                    className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor={idWhatsapp}
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    WhatsApp{" "}
                    <span className="font-normal text-ink-muted">(opcional)</span>
                  </label>
                  <input
                    id={idWhatsapp}
                    type="tel"
                    maxLength={30}
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="(44) 99999-0000"
                    className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor={idHorario}
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Horário de funcionamento{" "}
                    <span className="font-normal text-ink-muted">(opcional)</span>
                  </label>
                  <input
                    id={idHorario}
                    type="text"
                    maxLength={255}
                    value={horario}
                    onChange={(e) => setHorario(e.target.value)}
                    placeholder="Ex.: Seg a Sex: 08:00–18:00 | Sáb: 08:00–12:00"
                    className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor={idSite}
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Site ou Instagram{" "}
                    <span className="font-normal text-ink-muted">(opcional)</span>
                  </label>
                  <input
                    id={idSite}
                    type="text"
                    maxLength={255}
                    value={siteOuInstagram}
                    onChange={(e) => setSiteOuInstagram(e.target.value)}
                    placeholder="Ex.: @nomedolocal ou https://site.com.br"
                    className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                </div>

                {!ehCorrecao && (
                  <div className="sm:col-span-2">
                    <label
                      htmlFor={idMensagem}
                      className="mb-1 block text-xs font-semibold text-ink"
                    >
                      Observações ou breve descrição{" "}
                      <span className="font-normal text-ink-muted">
                        (opcional)
                      </span>
                    </label>
                    <textarea
                      id={idMensagem}
                      rows={2}
                      maxLength={800}
                      value={mensagem}
                      onChange={(e) => setMensagem(e.target.value)}
                      placeholder="Conte o que esse local oferece ou algum ponto de referência útil..."
                      className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                    />
                  </div>
                )}
              </div>

              {/* Identificação opcional do colaborador */}
              <div className="grid grid-cols-1 gap-3.5 border-t border-line pt-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={idNomeContato}
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Seu nome{" "}
                    <span className="font-normal text-ink-muted">(opcional)</span>
                  </label>
                  <input
                    id={idNomeContato}
                    type="text"
                    maxLength={100}
                    value={nomeContato}
                    onChange={(e) => setNomeContato(e.target.value)}
                    placeholder="Como podemos te identificar"
                    className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor={idEmailContato}
                    className="mb-1 block text-xs font-semibold text-ink"
                  >
                    Seu e-mail{" "}
                    <span className="font-normal text-ink-muted">(opcional)</span>
                  </label>
                  <input
                    id={idEmailContato}
                    type="email"
                    maxLength={160}
                    aria-invalid={Boolean(erroPorCampo(idEmailContato))}
                    aria-describedby={
                      erroPorCampo(idEmailContato)
                        ? `${idEmailContato}-erro`
                        : undefined
                    }
                    value={emailContato}
                    onChange={(e) => setEmailContato(e.target.value)}
                    placeholder="Para retorno se precisarmos confirmar"
                    className="w-full rounded-xl border border-line bg-page px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
                  />
                  {erroPorCampo(idEmailContato) && (
                    <p
                      id={`${idEmailContato}-erro`}
                      className="mt-1 text-xs font-semibold text-danger"
                    >
                      {erroPorCampo(idEmailContato)}
                    </p>
                  )}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Rodapé fixo com ações sempre visíveis em mobile, tablet e desktop */}
        {estadoEnvio.modo === "idle" && (
          <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-line bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-end sm:gap-2.5 sm:px-6 sm:py-4">
            <button
              type="button"
              onClick={aoFechar}
              className="btn-sutil min-h-[44px] w-full rounded-xl border border-line bg-page px-4 py-2 text-sm font-semibold text-ink hover:border-accent sm:min-h-[42px] sm:w-auto"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form={formId}
              disabled={enviando}
              className="btn-moderno inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-accent-contrast hover:bg-accent-hover disabled:opacity-60 sm:min-h-[42px] sm:w-auto"
            >
              {enviando
                ? "Enviando..."
                : ehCorrecao
                  ? "Enviar sugestão de correção"
                  : "Enviar sugestão de local"}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(conteudoModal, document.body);
}
