import type { Metadata } from "next";
import { HistoriaCarrossel } from "@/components/HistoriaCarrossel";
import { ScrollReveal } from "@/components/ScrollReveal";

export const metadata: Metadata = {
  title: "História de Assis Chateaubriand",
  description:
    "Conheça a história de Assis Chateaubriand (PR), sua fundação no Vale do Piquiri, os primeiros passos da educação, o desenvolvimento econômico e a galeria de prefeitos.",
  alternates: {
    canonical: "/historia",
  },
  openGraph: {
    title: "História de Assis Chateaubriand | Guia Assis",
    description:
      "Descubra como tudo começou e conheça a trajetória de Assis Chateaubriand (PR).",
    type: "article",
    images: ["/imagens/Assis.png"],
  },
};

const PERSONALIDADES_FUNDACAO = [
  "Governador do Paraná Paulo Pimentel",
  "Assessor do Governador Antônio Bruneti",
  "Adizio Figueiredo dos Santos, diretor-presidente da Colonizadora Norte do Paraná",
  "Manoel de Souza Ramos, interventor na época",
  "Dr. Rudy Alvarez, primeiro prefeito eleito",
  "Ator Lima Duarte, mestre de cerimônia da solenidade",
];

const PREFEITOS = [
  { nome: "Manoel de Souza Ramos", periodo: "1967 a 1969", nota: "Interventor" },
  { nome: "Rudy Alvarez", periodo: "1969 a 1973", nota: "Primeiro prefeito" },
  { nome: "Manoel de Souza Ramos", periodo: "1973 a 1977" },
  { nome: "Koite Dodô", periodo: "1977 a 1982" },
  { nome: "Luis Marcos Perdoncini", periodo: "1982 a 1983" },
  { nome: "Osvaldo Laghi", periodo: "1983 a 1988" },
  { nome: "Koite Dodô", periodo: "1989 a 1992" },
  { nome: "Luis do Amaral", periodo: "1993 a 1996" },
  { nome: "Vitor Pestana", periodo: "1997 a 2000" },
  { nome: "Vitor Pestana", periodo: "2000 a 2003" },
  { nome: "Dalila José de Mello", periodo: "2005 a 2008", nota: "Primeira prefeita" },
  { nome: "Dalila José de Mello", periodo: "2009 a 2012" },
  { nome: "Marcel Henrique Micheletto", periodo: "2013 a 2016" },
  { nome: "Marcel Henrique Micheletto", periodo: "2017 a 2018" },
  { nome: "João Aparecido Pegoraro", periodo: "2018 a 2020" },
  { nome: "Valter Aparecido Souza Correia", periodo: "2021 a 2024" },
  { nome: "Marcel Henrique Micheletto", periodo: "2025 a 2028" },
];

export default function HistoriaPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Cabeçalho editorial */}
      <header className="anim-hero-1 max-w-3xl space-y-4 border-b border-line pb-10">
        <p className="text-sm font-semibold text-accent">
          Memória e identidade local
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
          Saiba mais sobre Assis Chateaubriand
        </h1>
        <p className="text-base leading-relaxed text-ink-secondary sm:text-lg">
          Descubra como tudo começou: dos primeiros pioneiros no Vale do
          Piquiri em 1958 até a consolidação de uma das cidades mais dinâmicas
          do Oeste do Paraná.
        </p>
      </header>

      {/* Carrossel contínuo para a direita que pausa ao passar o mouse */}
      <HistoriaCarrossel />

      {/* Capítulos históricos + Linha do tempo de prefeitos */}
      <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="space-y-12 lg:col-span-7">
          {/* Capítulo 1 */}
          <ScrollReveal direcao="up">
            <article className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                História de Assis Chateaubriand
              </h2>
              <p className="leading-relaxed text-ink-secondary">
                A história de Assis Chateaubriand foi iniciada em{" "}
                <strong className="font-semibold text-ink">1958</strong>, quando
                a Colonizadora Norte do Paraná começou a desbravar a região do
                Vale do Piquiri. No dia 15 de dezembro de 1960, o pequeno
                povoado que pertencia ao município de Guaíra passou a integrar
                Toledo, sendo denominado &ldquo;Distrito de Tupãssi&rdquo;, que
                em Tupi-Guarani significa &ldquo;Mãe de Deus&rdquo;.
              </p>
              <p className="leading-relaxed text-ink-secondary">
                Este povoado cresceu surpreendentemente com a chegada dos
                pioneiros cheios de coragem que se embrenharam pelos sertões. O
                distrito de Tupãssi cresceu tanto que se desmembrou de Toledo e,
                por meio da{" "}
                <strong className="font-semibold text-ink">Lei nº 5.389</strong>
                , foi criado o Município de Assis Chateaubriand. Em{" "}
                <strong className="font-semibold text-ink">
                  20 de agosto de 1966
                </strong>
                , sobre o chão recém-trabalhado, nascia oficialmente o
                município, na época com cerca de 80 mil habitantes. Hoje Assis
                Chateaubriand conta com cerca de 36.808 habitantes.
              </p>

              <div className="card-moderno rounded-2xl border border-line bg-surface p-5">
                <h3 className="text-sm font-semibold text-ink">
                  Personalidades presentes na solenidade de fundação
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                  {PERSONALIDADES_FUNDACAO.map((pessoa) => (
                    <li key={pessoa} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                      />
                      <span>{pessoa}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </ScrollReveal>

          {/* Capítulo 2 */}
          <ScrollReveal direcao="up" delayMs={80}>
            <article className="space-y-4 border-t border-line pt-10">
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Primeiros passos da Educação
              </h2>
              <p className="leading-relaxed text-ink-secondary">
                Em 1961 surgiu a primeira escola primária e já se comemorava o 7
                de setembro com desfile cívico. Escolas foram construídas em
                ramais e povoados importantes. Em 1966, a Prefeitura montou uma
                serraria para beneficiar as madeiras utilizadas na construção de
                pontes, carteiras escolares e escolas por todo o interior do
                município.
              </p>
              <p className="leading-relaxed text-ink-secondary">
                Para levar a educação ao interior,{" "}
                <strong className="font-semibold text-ink">
                  130 escolas rurais
                </strong>{" "}
                foram erguidas. Praticamente não existiam professores formados
                e, para ensinar as crianças, foram contratadas pessoas da
                comunidade com dedicação ao ofício. Em pouco tempo vieram
                melhores estradas, pontes construídas e o fim da balsa no Rio
                Piquiri com a ponte em concreto.
              </p>
              <p className="leading-relaxed text-ink-secondary">
                Com as necessidades crescentes, chegaram a água encanada, a luz
                elétrica, as agências bancárias e novas empresas comerciais.
                Segundo o primeiro prefeito eleito, os pedidos da população na
                época concentravam-se majoritariamente na construção de escolas
                e estradas.
              </p>
            </article>
          </ScrollReveal>

          {/* Capítulo 3 */}
          <ScrollReveal direcao="up" delayMs={100}>
            <article className="space-y-4 border-t border-line pt-10">
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Construindo uma cidade
              </h2>
              <p className="leading-relaxed text-ink-secondary">
                Nos primeiros anos da região, o transporte era um grande desafio
                devido às estradas precárias, conhecidas como
                &ldquo;picadas&rdquo;, que tornavam a viagem até Toledo demorada
                e praticamente impossível em dias de chuva.
              </p>
              <p className="leading-relaxed text-ink-secondary">
                O desenvolvimento acelerado foi impulsionado pela agricultura —
                inicialmente dominada pelo cultivo de{" "}
                <strong className="font-semibold text-ink">hortelã</strong>, que
                ocupava cerca de 95% das plantações — e pela alta fertilidade da
                terra roxa, atraindo famílias de todo o país.
              </p>
              <p className="leading-relaxed text-ink-secondary">
                Com trabalho braçal à base de machados e enxadas, os pioneiros
                abriram lavouras enquanto habitavam barracas de lona. Serrarias
                locais processavam madeiras de lei, como ipê e peroba, para
                erguer as casas da cidade e dos distritos. Mesmo diante do barro
                e da poeira, o fluxo contínuo de moradores impulsionou
                rapidamente a infraestrutura urbana: primeira estação
                rodoviária, hospital, igrejas e comércios.
              </p>
            </article>
          </ScrollReveal>
        </div>

        {/* Galeria de Prefeitos */}
        <aside aria-labelledby="titulo-prefeitos" className="lg:col-span-5">
          <ScrollReveal direcao="right" delayMs={120}>
            <div className="sticky top-24 rounded-2xl border border-line bg-surface p-6">
              <h2
                id="titulo-prefeitos"
                className="text-xl font-bold tracking-tight text-ink"
              >
                Galeria de Prefeitos
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Gestores municipais desde a instalação de Assis Chateaubriand
                (1967–2028)
              </p>

              <ol className="mt-5 divide-y divide-line">
                {PREFEITOS.map((prefeito, indice) => (
                  <li
                    key={`${prefeito.nome}-${prefeito.periodo}`}
                    className="-mx-2 flex items-baseline justify-between gap-4 rounded-lg px-2 py-3 text-sm transition-colors hover:bg-subtle/70"
                  >
                    <div className="min-w-0">
                      <span className="mr-2 font-mono text-xs text-ink-muted">
                        {String(indice + 1).padStart(2, "0")}
                      </span>
                      <span className="font-semibold text-ink">
                        {prefeito.nome}
                      </span>
                      {prefeito.nota && (
                        <span className="ml-2 inline-block rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent">
                          {prefeito.nota}
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 text-xs font-medium text-ink-muted">
                      {prefeito.periodo}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </ScrollReveal>
        </aside>
      </div>
    </div>
  );
}
