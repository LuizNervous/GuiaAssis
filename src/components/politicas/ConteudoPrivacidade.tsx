"use client";

import Link from "next/link";
import type { ConteudoDocumentoProps } from "./ConteudoTermos";
import { EMAIL_CONTATO } from "./secoesPoliticas";

export function ConteudoPrivacidade({
  busca,
  idsVisiveis,
  acordeoesAbertos,
  alternarAcordeao,
  trocarDocumento,
  copiarAncora,
}: ConteudoDocumentoProps) {
  return (
            <article
              id="doc-privacidade"
              role="tabpanel"
              aria-labelledby="tab-privacidade"
              className="space-y-10"
            >
              {/* Resumo rápido */}
              {!busca.trim() && (
                <section className="rounded-2xl border border-line bg-surface p-6">
                  <p className="text-xs font-semibold text-accent">Em resumo</p>
                  <h2 className="mt-1 text-xl font-bold text-ink">
                    Sua privacidade no Guia Assis, sem rodeios
                  </h2>
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <a
                      href="#priv-coleta"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Só o necessário para funcionar
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Sem criar conta, você usa quase tudo sem informar nenhum
                        dado pessoal.
                      </p>
                    </a>
                    <a
                      href="#priv-mapa-armazenamento"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Seu GPS fica só no seu aparelho
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Ao usar &ldquo;Perto de mim&rdquo;, sua localização
                        nunca é enviada nem salva nos nossos servidores.
                      </p>
                    </a>
                    <a
                      href="#priv-terceiros"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Nada de venda de dados
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Não vendemos cadastros nem exibimos anúncios
                        direcionados.
                      </p>
                    </a>
                    <a
                      href="#priv-direitos"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Controle total e exclusão direta
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Edite seu nome, remova sua foto ou apague a conta
                        inteira em poucos cliques no seu perfil.
                      </p>
                    </a>
                  </div>
                </section>
              )}

              {/* Cláusula 01 */}
              {idsVisiveis.has("priv-coleta") && (
                <section
                  id="priv-coleta"
                  className="scroll-mt-24 space-y-5 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        01
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Quais dados coletamos e por quê
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("priv-coleta")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    Tratamos seus dados em conformidade com a{" "}
                    <strong className="text-ink">
                      Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018)
                    </strong>
                    , coletando apenas o mínimo necessário para entregar os
                    recursos que você escolher usar.
                  </p>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="rounded bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                        Banco de dados
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-ink">
                        Conta tradicional
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Nome completo, data de nascimento, e-mail e senha
                        protegida com hash bcrypt.
                      </p>
                    </div>
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="rounded bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                        Banco de dados
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-ink">
                        Login com Google
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Identificador único da conta Google, e-mail verificado,
                        nome de exibição e link da foto de perfil.
                      </p>
                    </div>
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="rounded bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                        Banco + ImageKit
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-ink">
                        Perfil e interações
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Locais favoritados, avaliações (nota de 1 a 5 e tags) e
                        foto de perfil opcional otimizada em WebP.
                      </p>
                    </div>
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="rounded bg-subtle px-2 py-0.5 text-[11px] font-semibold text-ink">
                        Só no seu navegador
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-ink">
                        Localização e acessibilidade
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Preferência de tema, tamanho da fonte e coordenadas do
                        botão &ldquo;Perto de mim&rdquo;.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-line bg-page">
                    <button
                      type="button"
                      onClick={() => alternarAcordeao("ip-codigos")}
                      aria-expanded={Boolean(acordeoesAbertos["ip-codigos"])}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-ink"
                    >
                      <span>
                        <span className="mr-2 rounded bg-accent-soft px-2 py-0.5 text-xs text-accent">
                          Detalhes
                        </span>
                        O que acontece com o IP e os códigos de verificação?
                      </span>
                      <span className="text-xs text-ink-muted">
                        {acordeoesAbertos["ip-codigos"] ? "▲" : "▼"}
                      </span>
                    </button>
                    {acordeoesAbertos["ip-codigos"] && (
                      <div className="space-y-2 border-t border-line px-4 py-3 text-sm leading-relaxed text-ink-secondary">
                        <p>
                          <strong className="text-ink">
                            Códigos de 6 dígitos:
                          </strong>{" "}
                          expiram em 15 minutos, aceitam no máximo 5 tentativas
                          e ficam guardados com criptografia HMAC.
                        </p>
                        <p>
                          <strong className="text-ink">Endereço IP:</strong>{" "}
                          analisado temporariamente em memória pelos limitadores
                          de requisição contra spam. Apenas ações de
                          administradores ficam registradas na auditoria.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Cláusula 02 */}
              {idsVisiveis.has("priv-uso") && (
                <section
                  id="priv-uso"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        02
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Para que usamos essas informações
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("priv-uso")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <ul className="max-w-3xl list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-secondary">
                    <li>
                      <strong className="text-ink">
                        Autenticação e sessão:
                      </strong>{" "}
                      confirmar sua identidade no cadastro, login e recuperação
                      de senha.
                    </li>
                    <li>
                      <strong className="text-ink">Personalização:</strong>{" "}
                      exibir sua foto no cabeçalho, guardar favoritos e vincular
                      avaliações.
                    </li>
                    <li>
                      <strong className="text-ink">
                        Comunidade transparente:
                      </strong>{" "}
                      exibir seu nome e foto junto às avaliações publicadas.
                    </li>
                    <li>
                      <strong className="text-ink">
                        E-mails transacionais:
                      </strong>{" "}
                      enviados apenas no cadastro ou na redefinição de senha —
                      sem spam.
                    </li>
                    <li>
                      <strong className="text-ink">
                        Proteção contra abusos:
                      </strong>{" "}
                      prevenir força bruta e requisições automatizadas
                      excessivas.
                    </li>
                  </ul>
                </section>
              )}

              {/* Cláusula 03 */}
              {idsVisiveis.has("priv-mapa-armazenamento") && (
                <section
                  id="priv-mapa-armazenamento"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        03
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Geolocalização, armazenamento local e cookies
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("priv-mapa-armazenamento")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    <strong className="text-ink">
                      Localização no mapa (GPS):
                    </strong>{" "}
                    totalmente opcional e usada apenas no seu aparelho para
                    calcular distâncias — nunca enviada nem gravada em
                    servidores.
                  </p>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    <strong className="text-ink">
                      Cookies e armazenamento local:
                    </strong>{" "}
                    não usamos cookies de rastreamento ou publicidade — apenas
                    cookies essenciais de autenticação protegidos (
                    <code className="font-mono text-xs text-ink">HttpOnly</code>
                    ) para manter sua sessão segura.
                  </p>

                  <div className="rounded-xl border border-line bg-page">
                    <button
                      type="button"
                      onClick={() => alternarAcordeao("armazenamento-local")}
                      aria-expanded={Boolean(
                        acordeoesAbertos["armazenamento-local"],
                      )}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-ink"
                    >
                      <span>
                        <span className="mr-2 rounded bg-accent-soft px-2 py-0.5 text-xs text-accent">
                          Transparência
                        </span>
                        Ver lista exata do que salvamos no seu navegador
                      </span>
                      <span className="text-xs text-ink-muted">
                        {acordeoesAbertos["armazenamento-local"] ? "▲" : "▼"}
                      </span>
                    </button>
                    {acordeoesAbertos["armazenamento-local"] && (
                      <div className="space-y-2 border-t border-line px-4 py-3 text-sm leading-relaxed text-ink-secondary">
                        <ul className="list-disc space-y-1.5 pl-5">
                          <li>
                            <code className="font-mono text-xs text-ink">
                              tema
                            </code>{" "}
                            e{" "}
                            <code className="font-mono text-xs text-ink">
                              tamanhoFonte
                            </code>{" "}
                            (localStorage) — preservam suas escolhas de
                            acessibilidade.
                          </li>
                          <li>
                            <code className="font-mono text-xs text-ink">
                              access_token
                            </code>{" "}
                            e{" "}
                            <code className="font-mono text-xs text-ink">
                              refresh_token
                            </code>{" "}
                            (cookies essenciais{" "}
                            <code className="font-mono text-xs text-ink">
                              HttpOnly
                            </code>
                            ) — autenticam e renovam sua sessão com segurança,
                            sem exposição ao JavaScript do navegador (não
                            salvamos tokens no{" "}
                            <code className="font-mono text-xs text-ink">
                              localStorage
                            </code>
                            ).
                          </li>
                          <li>
                            <code className="font-mono text-xs text-ink">
                              emailPendente
                            </code>{" "}
                            e{" "}
                            <code className="font-mono text-xs text-ink">
                              emailRecuperacao
                            </code>{" "}
                            (sessionStorage) — usados temporariamente na etapa
                            do código de 6 dígitos.
                          </li>
                        </ul>
                        <p className="text-xs text-ink-muted">
                          Serviços terceiros integrados (Google Tradutor, Login
                          com Google e Botpress) podem definir seus próprios
                          cookies quando carregados.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Cláusula 04 */}
              {idsVisiveis.has("priv-terceiros") && (
                <section
                  id="priv-terceiros"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        04
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Serviços externos utilizados pelo site
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("priv-terceiros")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      [
                        "Google OAuth",
                        'Autenticação rápida ao escolher "Entrar com o Google".',
                      ],
                      [
                        "Brevo",
                        "Envio dos e-mails com código de verificação e recuperação.",
                      ],
                      [
                        "ImageKit",
                        "Hospedagem otimizada da foto de perfil e fotos dos locais.",
                      ],
                      [
                        "OpenStreetMap / Leaflet",
                        "Carregamento dos blocos visuais do mapa interativo.",
                      ],
                      [
                        "Botpress (IAssis)",
                        "Processa mensagens enviadas no chatbot da página inicial.",
                      ],
                      [
                        "VLibras e Google Tradutor",
                        "Recursos opcionais de tradução para Libras e idiomas.",
                      ],
                    ].map(([nome, desc]) => (
                      <div
                        key={nome}
                        className="rounded-xl border border-line bg-page p-3.5"
                      >
                        <strong className="block text-sm text-ink">
                          {nome}
                        </strong>
                        <span className="mt-1 block text-xs leading-relaxed text-ink-secondary">
                          {desc}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Cláusula 05 */}
              {idsVisiveis.has("priv-seguranca") && (
                <section
                  id="priv-seguranca"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        05
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Como protegemos e por quanto tempo guardamos
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("priv-seguranca")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    Aplicamos boas práticas de segurança: HTTPS e SSL no banco,
                    senhas com hash bcrypt, autenticação por access token de
                    curta duração e refresh token com rotação armazenados em
                    cookies{" "}
                    <code className="font-mono text-xs text-ink">HttpOnly</code>{" "}
                    e controle de revogação (invalida sessões antigas após
                    logout, troca de senha ou bloqueio), Helmet, CORS restrito e
                    reprocessamento de imagens com Sharp (removendo metadados
                    extras).
                  </p>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    Seus dados permanecem armazenados enquanto sua conta estiver
                    ativa. Ao excluir sua conta, apagamos definitivamente
                    cadastro, favoritos, avaliações, códigos e foto de perfil.
                  </p>
                </section>
              )}

              {/* Cláusula 06 */}
              {idsVisiveis.has("priv-direitos") && (
                <section
                  id="priv-direitos"
                  className="scroll-mt-24 space-y-5 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        06
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Seus direitos pela LGPD e como exercê-los
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("priv-direitos")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="text-[11px] font-semibold text-accent">
                        Autoatendimento
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-ink">
                        Editar nome ou trocar foto
                      </h3>
                      <p className="mt-1 text-xs text-ink-secondary">
                        Altere seu nome, suba uma nova foto ou remova a atual.
                      </p>
                      <Link
                        href="/perfil"
                        className="mt-3 inline-block text-xs font-semibold text-accent hover:underline"
                      >
                        Abrir Meu Perfil
                      </Link>
                    </div>
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="text-[11px] font-semibold text-accent">
                        Autoatendimento
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-ink">
                        Gerenciar avaliações e favoritos
                      </h3>
                      <p className="mt-1 text-xs text-ink-secondary">
                        Consulte, edite ou apague avaliações e locais salvos.
                      </p>
                      <Link
                        href="/perfil"
                        className="mt-3 inline-block text-xs font-semibold text-accent hover:underline"
                      >
                        Ver minhas atividades
                      </Link>
                    </div>
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="text-[11px] font-semibold text-accent">
                        Autoatendimento
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-ink">
                        Excluir conta permanentemente
                      </h3>
                      <p className="mt-1 text-xs text-ink-secondary">
                        Remove perfil, foto, favoritos e avaliações após
                        confirmação.
                      </p>
                      <Link
                        href="/perfil"
                        className="mt-3 inline-block text-xs font-semibold text-accent hover:underline"
                      >
                        Ir para Configurações
                      </Link>
                    </div>
                    <div className="rounded-xl border border-line bg-page p-4">
                      <span className="text-[11px] font-semibold text-accent">
                        Atendimento direto
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-ink">
                        Outras solicitações LGPD
                      </h3>
                      <p className="mt-1 text-xs text-ink-secondary">
                        Precisa de cópia dos dados ou ajuda com a conta?
                      </p>
                      <a
                        href={`mailto:${EMAIL_CONTATO}?subject=Privacidade%20e%20LGPD%20-%20Guia%20Assis`}
                        className="mt-3 inline-block text-xs font-semibold text-accent hover:underline"
                      >
                        Enviar e-mail
                      </a>
                    </div>
                  </div>

                  <div className="rounded-xl border border-line bg-page">
                    <button
                      type="button"
                      onClick={() => alternarAcordeao("responsaveis-lgpd")}
                      aria-expanded={Boolean(
                        acordeoesAbertos["responsaveis-lgpd"],
                      )}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-ink"
                    >
                      <span>
                        <span className="mr-2 rounded bg-accent-soft px-2 py-0.5 text-xs text-accent">
                          Responsáveis
                        </span>
                        Quem responde pela privacidade do Guia Assis?
                      </span>
                      <span className="text-xs text-ink-muted">
                        {acordeoesAbertos["responsaveis-lgpd"] ? "▲" : "▼"}
                      </span>
                    </button>
                    {acordeoesAbertos["responsaveis-lgpd"] && (
                      <div className="border-t border-line px-4 py-3 text-sm leading-relaxed text-ink-secondary">
                        A equipe desenvolvedora do Guia Assis atua como
                        controladora e canal de atendimento para assuntos de
                        privacidade. Pedidos enviados para{" "}
                        <a
                          href={`mailto:${EMAIL_CONTATO}`}
                          className="font-semibold text-accent underline"
                        >
                          {EMAIL_CONTATO}
                        </a>{" "}
                        são respondidos respeitando os prazos da LGPD.
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Transição para Termos */}
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold text-accent">
                    Outro documento
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-ink">
                    Ainda não viu os Termos de Uso?
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Confira as regras das avaliações, do mapa, do IAssis e como
                    solicitar ajustes em locais cadastrados.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => trocarDocumento("termos", true)}
                  className="shrink-0 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover"
                >
                  Ler Termos de Uso
                </button>
              </div>
            </article>
  );
}
