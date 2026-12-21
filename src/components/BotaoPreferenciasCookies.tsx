"use client";

import { useConsent } from "@/contexts/ConsentContext";

export function BotaoPreferenciasCookies() {
  const { abrirPreferenciasCookies } = useConsent();

  return (
    <button
      type="button"
      onClick={abrirPreferenciasCookies}
      className="cursor-pointer text-left transition-colors hover:text-accent"
    >
      Preferências de cookies
    </button>
  );
}
