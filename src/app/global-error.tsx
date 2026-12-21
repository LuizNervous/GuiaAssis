"use client";

import "./globals.css";
import { useEffect } from "react";
import { registrarErro } from "@/lib/monitoramento";

export default function ErroGlobal({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    registrarErro(error, { origem: "global-error", digest: error.digest });
  }, [error]);

  return (
    <html lang="pt-BR">
      <body className="flex min-h-screen items-center justify-center bg-page px-4 text-ink">
        <title>Erro inesperado | Guia Assis</title>
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold">Erro inesperado</h1>
          <p className="mt-3 text-sm text-ink-secondary">
            Ocorreu um problema ao carregar o Guia Assis. Tente novamente.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            className="mt-6 inline-flex min-h-[46px] items-center justify-center rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
          >
            Tentar novamente
          </button>
        </div>
      </body>
    </html>
  );
}
