"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useMontado } from "@/lib/useMontado";
import type { TemaAcessibilidade } from "@/types";

const TEMAS_VALIDOS = new Set<TemaAcessibilidade>([
  "padrao",
  "escuro",
  "contraste",
  "tricromacia",
  "dicromacia",
  "monocromacia",
]);

interface AccessibilityContextValue {
  tema: TemaAcessibilidade;
  tamanhoFonte: number;
  mudarTema: (novoTema: TemaAcessibilidade) => void;
  mudarTamanhoFonte: (novoTamanho: number) => void;
  resetarPreferencias: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(
  null,
);

function lerTemaInicial(): TemaAcessibilidade {
  if (typeof window === "undefined") return "padrao";
  const salvo = window.localStorage.getItem("tema") as TemaAcessibilidade | null;
  return salvo && TEMAS_VALIDOS.has(salvo) ? salvo : "padrao";
}

function lerFonteInicial(): number {
  if (typeof window === "undefined") return 100;
  const salvo = Number(window.localStorage.getItem("tamanhoFonte"));
  if (!Number.isFinite(salvo) || salvo < 80 || salvo > 150) return 100;
  return salvo;
}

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

function gravar(chave: string, valor: string) {
  try {
    window.localStorage.setItem(chave, valor);
  } catch {
    // Armazenamento indisponível (modo privado, cota): ignora.
  }
  notificar();
}

const temaNoServidor = (): TemaAcessibilidade => "padrao";
const fonteNoServidor = () => 100;

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const tema = useSyncExternalStore(inscrever, lerTemaInicial, temaNoServidor);
  const tamanhoFonte = useSyncExternalStore(
    inscrever,
    lerFonteInicial,
    fonteNoServidor,
  );
  const montado = useMontado();

  // Aplica as preferências no <html>. Só depois de montar, para não sobrescrever
  // o valor aplicado pelo script inicial durante a hidratação.
  useEffect(() => {
    if (!montado) return;
    document.documentElement.setAttribute("data-tema", tema);
  }, [tema, montado]);

  useEffect(() => {
    if (!montado) return;
    document.documentElement.style.fontSize = `${tamanhoFonte}%`;
  }, [tamanhoFonte, montado]);

  const mudarTema = useCallback((novoTema: TemaAcessibilidade) => {
    if (TEMAS_VALIDOS.has(novoTema)) {
      gravar("tema", novoTema);
    }
  }, []);

  const mudarTamanhoFonte = useCallback((novoTamanho: number) => {
    const limitado = Math.min(150, Math.max(80, Math.round(novoTamanho / 10) * 10));
    gravar("tamanhoFonte", String(limitado));
  }, []);

  const resetarPreferencias = useCallback(() => {
    gravar("tema", "padrao");
    gravar("tamanhoFonte", "100");
  }, []);
  const valor = useMemo(
    () => ({
      tema,
      tamanhoFonte,
      mudarTema,
      mudarTamanhoFonte,
      resetarPreferencias,
    }),
    [tema, tamanhoFonte, mudarTema, mudarTamanhoFonte, resetarPreferencias],
  );

  return (
    <AccessibilityContext.Provider value={valor}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const contexto = useContext(AccessibilityContext);
  if (!contexto) {
    throw new Error(
      "useAccessibility precisa ser usado dentro de AccessibilityProvider.",
    );
  }
  return contexto;
}
