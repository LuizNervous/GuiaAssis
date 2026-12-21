"use client";

import Link from "next/link";
import { useEffect } from "react";
import { registrarErro } from "@/lib/monitoramento";

export default function ErroDaPagina({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    registrarErro(error, { origem: "error-boundary", digest: error.digest });
  }, [error]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
      <div
        aria-hidden="true"
        className="flex h-16 w-16 items-center justify-center rounded-full bg-danger-soft text-3xl text-danger"
      >
        !
      </div>
      <h1 className="mt-5 font-display text-2xl font-bold text-ink sm:text-3xl">
        Algo deu errado
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-secondary sm:text-base">
        Não foi possível exibir esta página agora. Tente novamente; se o
        problema continuar, volte mais tarde.
      </p>
      {error.digest && (
        <p className="mt-2 text-xs text-ink-muted">Código: {error.digest}</p>
      )}

      <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <button
          type="button"
          onClick={() => retry()}
          className="btn-moderno inline-flex min-h-[46px] items-center justify-center rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
        >
          Tentar novamente
        </button>
        <Link
          href="/"
          className="btn-sutil inline-flex min-h-[46px] items-center justify-center rounded-xl border border-line bg-surface px-6 py-3 text-sm font-semibold text-ink hover:bg-subtle"
        >
          Ir para o início
        </Link>
      </div>
    </div>
  );
}
