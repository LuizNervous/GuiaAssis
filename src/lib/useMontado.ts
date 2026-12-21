"use client";

import { useSyncExternalStore } from "react";

const semAssinatura = () => () => {};

/**
 * `false` no servidor e durante a hidratação; `true` depois que o componente
 * está no cliente. Evita divergência de hidratação sem usar setState em effect.
 */
export function useMontado(): boolean {
  return useSyncExternalStore(
    semAssinatura,
    () => true,
    () => false,
  );
}

/** Retorna se a página rolou mais que `limitePx` (false no servidor). */
export function useRolou(limitePx = 12): boolean {
  return useSyncExternalStore(
    (aoMudar) => {
      window.addEventListener("scroll", aoMudar, { passive: true });
      return () => window.removeEventListener("scroll", aoMudar);
    },
    () => window.scrollY > limitePx,
    () => false,
  );
}
