import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

interface AuthShellProps {
  titulo: string;
  subtitulo: string;
  destaqueTitulo: string;
  destaqueTexto: string;
  children: ReactNode;
  rodape?: ReactNode;
  mostrarAvisoLegal?: boolean;
}

export function AuthShell({
  titulo,
  subtitulo,
  destaqueTitulo,
  destaqueTexto,
  children,
  rodape,
  mostrarAvisoLegal = true,
}: AuthShellProps) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-3xl border border-line bg-surface shadow-sm lg:grid-cols-12">
        {/* Painel editorial lateral (desktop) */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0b162c] p-10 text-white lg:col-span-5 lg:flex">
          <Image
            src="/imagens/Assis.png"
            alt="Assis Chateaubriand, Paraná"
            fill
            sizes="40vw"
            className="object-cover opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#081326]/95 via-[#0b1b38]/75 to-[#0b1b38]/55"
          />

          <div className="relative z-10 flex items-center gap-3">
            <Image
              src="/imagens/icone.png"
              alt="Guia Assis"
              width={40}
              height={40}
              className="h-10 w-10 rounded-xl object-contain"
            />
            <div>
              <p className="font-display text-lg font-bold leading-tight">
                Guia Assis
              </p>
              <p className="text-xs text-sky-200">Assis Chateaubriand, PR</p>
            </div>
          </div>

          <div className="relative z-10 space-y-4">
            <h2 className="font-display text-3xl font-bold leading-tight tracking-tight">
              {destaqueTitulo}
            </h2>
            <p className="text-sm leading-relaxed text-white/80">
              {destaqueTexto}
            </p>
          </div>

          <div className="relative z-10 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <p className="text-xs font-semibold text-sky-200">
              Conta protegida por padrão
            </p>
            <p className="mt-1 text-xs leading-relaxed text-white/80">
              Senhas com hash bcrypt, verificação de e-mail por código de 6
              dígitos e sessões assinadas com invalidação automática.
            </p>
          </div>
        </aside>

        {/* Formulário */}
        <section className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7">
          <div className="mx-auto w-full max-w-md">
            <header className="mb-6">
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {titulo}
              </h1>
              <p className="mt-1.5 text-sm text-ink-secondary">{subtitulo}</p>
            </header>

            {children}

            {mostrarAvisoLegal && (
              <p className="mt-6 text-center text-xs leading-relaxed text-ink-muted">
                Ao continuar, você concorda com os{" "}
                <Link
                  href="/politicas&termos?doc=termos"
                  className="font-semibold text-accent hover:underline"
                >
                  Termos de Uso
                </Link>{" "}
                e a{" "}
                <Link
                  href="/politicas&termos?doc=privacidade"
                  className="font-semibold text-accent hover:underline"
                >
                  Política de Privacidade
                </Link>
                .
              </p>
            )}

            {rodape && (
              <div className="mt-6 border-t border-line pt-5 text-center text-sm text-ink-secondary">
                {rodape}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
