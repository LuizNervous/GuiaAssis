import Image from "next/image";
import Link from "next/link";
import { BotaoPreferenciasCookies } from "@/components/BotaoPreferenciasCookies";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface text-ink">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-6 md:pb-12 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          {/* Identidade */}
          <div className="md:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/imagens/icone.png"
                alt="Guia Assis"
                width={36}
                height={36}
                className="h-9 w-9 rounded-lg object-contain"
              />
              <span className="font-display text-lg font-bold tracking-tight text-ink">
                Guia Assis
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-muted">
              O guia digital de Assis Chateaubriand, Paraná. Pontos turísticos,
              serviços, mapa interativo e história da cidade com foco em
              acessibilidade.
            </p>
          </div>

          {/* Links rápidos */}
          <div>
            <h3 className="text-sm font-semibold text-ink">Explorar</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href="/" className="transition-colors hover:text-accent">
                  Início
                </Link>
              </li>
              <li>
                <Link
                  href="/mapa"
                  className="transition-colors hover:text-accent"
                >
                  Mapa interativo
                </Link>
              </li>
              <li>
                <Link
                  href="/servicos"
                  className="transition-colors hover:text-accent"
                >
                  Guia de serviços
                </Link>
              </li>
              <li>
                <Link
                  href="/cidade"
                  className="transition-colors hover:text-accent"
                >
                  Conheça Assis
                </Link>
              </li>
              <li>
                <Link
                  href="/utilidade-publica"
                  className="transition-colors hover:text-accent"
                >
                  Utilidade pública
                </Link>
              </li>
              <li>
                <Link
                  href="/historia"
                  className="transition-colors hover:text-accent"
                >
                  História da cidade
                </Link>
              </li>
            </ul>
          </div>

          {/* Transparência */}
          <div>
            <h3 className="text-sm font-semibold text-ink">Transparência</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
              <li>
                <Link
                  href="/politicas-termos?doc=termos"
                  className="transition-colors hover:text-accent"
                >
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link
                  href="/politicas-termos?doc=privacidade"
                  className="transition-colors hover:text-accent"
                >
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <BotaoPreferenciasCookies />
              </li>
              <li>
                <a
                  href="mailto:guia.assis.pr@gmail.com"
                  className="transition-colors hover:text-accent"
                >
                  guia.assis.pr@gmail.com
                </a>
              </li>
            </ul>
          </div>

          {/* Equipe */}
          <div>
            <h3 className="text-sm font-semibold text-ink">Desenvolvido por</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
              <li>
                <a
                  href="https://curriculoescolar.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-accent"
                >
                  Luiz Gustavo
                </a>
              </li>
              <li>Bruno Eduardo</li>
              <li>Gabriel Bombarda</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-line pt-6 text-xs text-ink-muted sm:flex-row">
          <p>© 2026 Guia Assis — Todos os direitos reservados.</p>
          <p>Feito em Assis Chateaubriand, Paraná.</p>
        </div>
      </div>
    </footer>
  );
}
