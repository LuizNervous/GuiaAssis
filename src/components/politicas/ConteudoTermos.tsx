"use client";

import Link from "next/link";
import { EMAIL_CONTATO, type DocId } from "./secoesPoliticas";

export interface ConteudoDocumentoProps {
  busca: string;
  idsVisiveis: Set<string>;
  acordeoesAbertos: Record<string, boolean>;
  alternarAcordeao: (chave: string) => void;
  trocarDocumento: (novoDoc: DocId, rolarTopo?: boolean) => void;
  copiarAncora: (id: string) => void;
}

export function ConteudoTermos({
  busca,
  idsVisiveis,
  acordeoesAbertos,
  alternarAcordeao,
  trocarDocumento,
  copiarAncora,
}: ConteudoDocumentoProps) {
  return (
            <article
              id="doc-termos"
              role="tabpanel"
              aria-labelledby="tab-termos"
              className="space-y-10"
            >
              {/* Resumo rápido */}
              {!busca.trim() && (
                <section className="rounded-2xl border border-line bg-surface p-6">
                  <p className="text-xs font-semibold text-accent">Em resumo</p>
                  <h2 className="mt-1 text-xl font-bold text-ink">
                    O essencial dos Termos de Uso em 30 segundos
                  </h2>
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <a
                      href="#termos-o-que-e"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Guia gratuito e informativo
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Reúne mapa, serviços e história de Assis Chateaubriand
                        como projeto educacional e comunitário.
                      </p>
                    </a>
                    <a
                      href="#termos-informacoes"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Confirme horários críticos
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Endereços e horários locais podem mudar. Em emergências
                        ou saúde, valide sempre com o local.
                      </p>
                    </a>
                    <a
                      href="#termos-conduta"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Avaliações reais e respeito
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Use estrelas e tags com honestidade. Spam, abuso ou
                        manipulação podem levar à remoção ou bloqueio.
                      </p>
                    </a>
                    <a
                      href="#termos-estabelecimentos"
                      className="rounded-xl border border-line bg-page p-4 transition-colors hover:border-accent"
                    >
                      <h3 className="text-sm font-bold text-ink">
                        Dono de um local listado?
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        Se precisar corrigir nome, endereço, foto ou pedir a
                        retirada de um ponto, basta escrever para nós.
                      </p>
                    </a>
                  </div>
                </section>
              )}

              {/* Cláusula 01 */}
              {idsVisiveis.has("termos-o-que-e") && (
                <section
                  id="termos-o-que-e"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        01
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Sobre o Guia Assis e aceitação
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("termos-o-que-e")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    O <strong className="text-ink">Guia Assis</strong>{" "}
                    (guiaassis.vercel.app) é um guia digital gratuito
                    sobre Assis Chateaubriand (PR), desenvolvido como Projeto
                    Final de Curso (PFC) por estudantes de Informática. Ele
                    reúne mapa interativo, listagem de serviços, pontos de
                    interesse, história da cidade, sistema de favoritos e
                    avaliações, recursos de acessibilidade e o assistente
                    virtual <strong className="text-ink">IAssis</strong>.
                  </p>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    Ao navegar pelo site, criar uma conta ou entrar com o
                    Google, você concorda com estes Termos de Uso e com a nossa{" "}
                    <button
                      type="button"
                      onClick={() => trocarDocumento("privacidade", true)}
                      className="font-semibold text-accent underline underline-offset-2"
                    >
                      Política de Privacidade
                    </button>
                    . Se não concordar com algum ponto, você pode parar de usar
                    a plataforma ou excluir sua conta a qualquer momento.
                  </p>
                </section>
              )}

              {/* Cláusula 02 */}
              {idsVisiveis.has("termos-conta") && (
                <section
                  id="termos-conta"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        02
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Cadastro, conta e segurança
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("termos-conta")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    Você não precisa de conta para consultar o mapa, os serviços
                    ou a história da cidade. O cadastro só é necessário quando
                    você quiser <strong className="text-ink">salvar favoritos</strong>,{" "}
                    <strong className="text-ink">avaliar locais</strong> e
                    manter seu perfil personalizado.
                  </p>
                  <ul className="max-w-3xl list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-secondary">
                    <li>
                      <strong className="text-ink">Dados verdadeiros:</strong>{" "}
                      informe um nome e um e-mail válidos (no cadastro
                      tradicional, enviamos um código de 6 dígitos para
                      confirmar que o e-mail é seu).
                    </li>
                    <li>
                      <strong className="text-ink">Sua senha é pessoal:</strong>{" "}
                      guarde suas credenciais com cuidado. Ao trocar a senha,
                      encerramos automaticamente sessões antigas.
                    </li>
                    <li>
                      <strong className="text-ink">
                        Uso por menores de idade:
                      </strong>{" "}
                      se você tiver menos de 18 anos, use a plataforma com o
                      conhecimento e a orientação de seus pais ou responsáveis.
                    </li>
                    <li>
                      <strong className="text-ink">
                        Encerramento voluntário:
                      </strong>{" "}
                      você pode apagar sua conta definitivamente diretamente em{" "}
                      <Link
                        href="/perfil"
                        className="font-semibold text-accent underline underline-offset-2"
                      >
                        Meu Perfil
                      </Link>
                      .
                    </li>
                  </ul>
                </section>
              )}

              {/* Cláusula 03 */}
              {idsVisiveis.has("termos-conduta") && (
                <section
                  id="termos-conduta"
                  className="scroll-mt-24 space-y-5 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        03
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Regras de boa convivência e avaliações
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("termos-conduta")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    As avaliações (notas de 1 a 5 estrelas e tags da comunidade)
                    ajudam moradores e visitantes a escolher melhor onde ir.
                  </p>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-[var(--success)]/40 bg-page p-4">
                      <h3 className="text-sm font-bold text-ink">
                        O que esperamos de você
                      </h3>
                      <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink-secondary">
                        <li>
                          Avaliar locais que você realmente conhece ou visitou.
                        </li>
                        <li>
                          Atualizar ou remover sua avaliação no perfil se mudar
                          de ideia.
                        </li>
                        <li>
                          Usar foto de perfil adequada, sem conteúdo ofensivo ou
                          ilegal.
                        </li>
                        <li>
                          Avisar nossa equipe se notar algum erro no mapa ou nos
                          dados.
                        </li>
                      </ul>
                    </div>
                    <div className="rounded-xl border border-[var(--danger)]/40 bg-page p-4">
                      <h3 className="text-sm font-bold text-ink">
                        O que não é permitido
                      </h3>
                      <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink-secondary">
                        <li>
                          Criar contas falsas para inflar ou derrubar notas de
                          um local.
                        </li>
                        <li>
                          Usar robôs, scrapers ou disparo massivo de requisições.
                        </li>
                        <li>
                          Tentar invadir o painel administrativo ou explorar
                          falhas de segurança.
                        </li>
                        <li>
                          Enviar imagens impróprias, violentas ou de terceiros
                          sem permissão.
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-xl border border-line bg-page">
                    <button
                      type="button"
                      onClick={() => alternarAcordeao("mod-bloqueio")}
                      aria-expanded={Boolean(acordeoesAbertos["mod-bloqueio"])}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-ink"
                    >
                      <span>
                        <span className="mr-2 rounded bg-accent-soft px-2 py-0.5 text-xs text-accent">
                          Na prática
                        </span>
                        Como funciona a moderação e o bloqueio de contas?
                      </span>
                      <span className="text-xs text-ink-muted">
                        {acordeoesAbertos["mod-bloqueio"] ? "▲" : "▼"}
                      </span>
                    </button>
                    {acordeoesAbertos["mod-bloqueio"] && (
                      <div className="space-y-2 border-t border-line px-4 py-3 text-sm leading-relaxed text-ink-secondary">
                        <p>
                          Administradores autorizados podem remover avaliações
                          que violem estas regras, bloquear contas envolvidas em
                          abuso ou excluir cadastros fraudulentos. Quando uma
                          conta é bloqueada, o acesso é encerrado imediatamente
                          no servidor.
                        </p>
                        <p>
                          Acha que houve algum engano? Escreva para{" "}
                          <a
                            href={`mailto:${EMAIL_CONTATO}`}
                            className="font-semibold text-accent underline"
                          >
                            {EMAIL_CONTATO}
                          </a>{" "}
                          informando o e-mail da conta.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Cláusula 04 */}
              {idsVisiveis.has("termos-informacoes") && (
                <section
                  id="termos-informacoes"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        04
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Precisão das informações, rotas e IAssis
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("termos-informacoes")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    Mantemos o guia com cuidado, mas comércios trocam de
                    endereço, alteram horários ou encerram atividades sem aviso
                    prévio. Todas as informações do Guia Assis têm caráter{" "}
                    <strong className="text-ink">
                      estritamente informativo
                    </strong>
                    .
                  </p>
                  <div className="max-w-3xl rounded-xl border border-accent/40 bg-accent-soft p-4 text-sm leading-relaxed text-ink">
                    <strong>Serviços essenciais e emergências:</strong> para
                    hospitais, UBS, farmácias de plantão ou situações urgentes,
                    confirme sempre o funcionamento diretamente pelos canais
                    oficiais ou telefones de emergência antes de se deslocar.
                  </div>
                  <ul className="max-w-3xl list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-secondary">
                    <li>
                      <strong className="text-ink">Rotas externas:</strong> os
                      botões que abrem rotas no Google Maps ou no Waze levam
                      você para aplicativos de terceiros.
                    </li>
                    <li>
                      <strong className="text-ink">Chatbot IAssis:</strong> usa
                      inteligência artificial (Botpress) para dúvidas gerais
                      sobre a cidade. Respostas automatizadas podem conter
                      imprecisões — não confie nelas para decisões médicas,
                      jurídicas ou emergenciais, e evite enviar senhas ou
                      documentos no chat.
                    </li>
                  </ul>
                </section>
              )}

              {/* Cláusula 05 */}
              {idsVisiveis.has("termos-estabelecimentos") && (
                <section
                  id="termos-estabelecimentos"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        05
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Propriedade intelectual e estabelecimentos listados
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("termos-estabelecimentos")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    O visual, os textos autorais e a organização do Guia Assis
                    pertencem aos autores do projeto. Os dados cartográficos do
                    mapa pertencem aos colaboradores do{" "}
                    <strong className="text-ink">OpenStreetMap</strong>, e os
                    nomes, marcas e fachadas dos comércios pertencem aos seus
                    respectivos titulares. A presença de um estabelecimento não
                    representa parceria comercial ou patrocínio.
                  </p>

                  <div className="rounded-xl border border-line bg-page">
                    <button
                      type="button"
                      onClick={() => alternarAcordeao("comerciantes")}
                      aria-expanded={Boolean(acordeoesAbertos["comerciantes"])}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-ink"
                    >
                      <span>
                        <span className="mr-2 rounded bg-accent-soft px-2 py-0.5 text-xs text-accent">
                          Comerciantes
                        </span>
                        É responsável por um local listado e quer atualizar ou
                        remover?
                      </span>
                      <span className="text-xs text-ink-muted">
                        {acordeoesAbertos["comerciantes"] ? "▲" : "▼"}
                      </span>
                    </button>
                    {acordeoesAbertos["comerciantes"] && (
                      <div className="border-t border-line px-4 py-3 text-sm leading-relaxed text-ink-secondary">
                        Envie um e-mail para{" "}
                        <a
                          href={`mailto:${EMAIL_CONTATO}`}
                          className="font-semibold text-accent underline"
                        >
                          {EMAIL_CONTATO}
                        </a>{" "}
                        com o nome do estabelecimento e o que precisa ser
                        ajustado (endereço, categoria, foto ou remoção).
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Cláusula 06 */}
              {idsVisiveis.has("termos-disponibilidade") && (
                <section
                  id="termos-disponibilidade"
                  className="scroll-mt-24 space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent">
                        06
                      </span>
                      <h2 className="text-xl font-bold text-ink sm:text-2xl">
                        Disponibilidade, responsabilidade e atualizações
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarAncora("termos-disponibilidade")}
                      className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent"
                    >
                      Copiar link
                    </button>
                  </div>
                  <p className="max-w-3xl leading-relaxed text-ink-secondary">
                    Como um projeto acadêmico hospedado em serviços em nuvem, o
                    Guia Assis é oferecido &ldquo;como está&rdquo;, podendo
                    passar por pausas temporárias para manutenção ou
                    instabilidades em serviços terceiros. Não nos
                    responsabilizamos por prejuízos indiretos decorrentes de
                    informações desatualizadas de terceiros ou indisponibilidade
                    momentânea. Estes Termos são regidos pelas leis da República
                    Federativa do Brasil.
                  </p>
                </section>
              )}

              {/* Transição para Privacidade */}
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold text-accent">
                    Próximo documento
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-ink">
                    Quer saber o que fazemos com seus dados?
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Veja na Política de Privacidade o que armazenamos e seus
                    direitos pela LGPD.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => trocarDocumento("privacidade", true)}
                  className="shrink-0 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover"
                >
                  Ler Política de Privacidade
                </button>
              </div>
            </article>
  );
}
