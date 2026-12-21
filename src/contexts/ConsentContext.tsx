"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useMontado } from "@/lib/useMontado";

export type PreferenciaCookies = "todos" | "essenciais" | null;

const CHAVE_STORAGE = "consentimento_cookies_v1";

interface ConsentContextValue {
  preferencia: PreferenciaCookies;
  decidido: boolean;
  permiteTerceiros: boolean;
  bannerAberto: boolean;
  aceitarTodos: () => void;
  aceitarApenasEssenciais: () => void;
  abrirPreferenciasCookies: () => void;
  fecharBanner: () => void;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

const ouvintes = new Set<() => void>();

function inscrever(aoMudar: () => void) {
  ouvintes.add(aoMudar);
  window.addEventListener("storage", aoMudar);
  return () => {
    ouvintes.delete(aoMudar);
    window.removeEventListener("storage", aoMudar);
  };
}

function notificar() {
  ouvintes.forEach((ouvinte) => ouvinte());
}

function lerPreferencia(): PreferenciaCookies {
  if (typeof window === "undefined") return null;
  try {
    const salvo = window.localStorage.getItem(CHAVE_STORAGE);
    if (salvo === "todos" || salvo === "essenciais") return salvo;
  } catch {
    // Armazenamento indisponível
  }
  return null;
}

function gravarPreferencia(valor: Exclude<PreferenciaCookies, null>) {
  try {
    window.localStorage.setItem(CHAVE_STORAGE, valor);
  } catch {
    // Ignora se localStorage estiver bloqueado
  }
  notificar();
}

const snapshotServidor = (): PreferenciaCookies => null;

export function ConsentProvider({ children }: { children: ReactNode }) {
  const preferencia = useSyncExternalStore(
    inscrever,
    lerPreferencia,
    snapshotServidor,
  );
  const montado = useMontado();
  const [reabertoManualmente, setReabertoManualmente] = useState(false);

  const decidido = preferencia !== null;
  const permiteTerceiros = montado && preferencia === "todos";
  const bannerAberto = montado && (!decidido || reabertoManualmente);

  const aceitarTodos = useCallback(() => {
    gravarPreferencia("todos");
    setReabertoManualmente(false);
  }, []);

  const aceitarApenasEssenciais = useCallback(() => {
    gravarPreferencia("essenciais");
    setReabertoManualmente(false);
  }, []);

  const abrirPreferenciasCookies = useCallback(() => {
    setReabertoManualmente(true);
  }, []);

  const fecharBanner = useCallback(() => {
    setReabertoManualmente(false);
  }, []);

  const valor = useMemo(
    () => ({
      preferencia,
      decidido,
      permiteTerceiros,
      bannerAberto,
      aceitarTodos,
      aceitarApenasEssenciais,
      abrirPreferenciasCookies,
      fecharBanner,
    }),
    [
      preferencia,
      decidido,
      permiteTerceiros,
      bannerAberto,
      aceitarTodos,
      aceitarApenasEssenciais,
      abrirPreferenciasCookies,
      fecharBanner,
    ],
  );

  return (
    <ConsentContext.Provider value={valor}>{children}</ConsentContext.Provider>
  );
}

export function useConsent() {
  const contexto = useContext(ConsentContext);
  if (!contexto) {
    throw new Error("useConsent precisa ser usado dentro de ConsentProvider.");
  }
  return contexto;
}
