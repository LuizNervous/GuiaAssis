import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
      <p
        aria-hidden="true"
        className="font-display text-7xl font-extrabold tracking-tight text-accent sm:text-8xl"
      >
        404
      </p>
      <h1 className="mt-4 font-display text-2xl font-bold text-ink sm:text-3xl">
        Página não encontrada
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-secondary sm:text-base">
        O endereço que você tentou acessar não existe ou foi movido. Que tal
        explorar a cidade por um destes caminhos?
      </p>

      <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Link
          href="/"
          className="btn-moderno inline-flex min-h-[46px] items-center justify-center rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
        >
          Voltar ao início
        </Link>
        <Link
          href="/mapa"
          className="btn-sutil inline-flex min-h-[46px] items-center justify-center rounded-xl border border-line bg-surface px-6 py-3 text-sm font-semibold text-ink hover:bg-subtle"
        >
          Abrir o mapa
        </Link>
        <Link
          href="/servicos"
          className="btn-sutil inline-flex min-h-[46px] items-center justify-center rounded-xl border border-line bg-surface px-6 py-3 text-sm font-semibold text-ink hover:bg-subtle"
        >
          Guia de serviços
        </Link>
      </div>
    </div>
  );
}
