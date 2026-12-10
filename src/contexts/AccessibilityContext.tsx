"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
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

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<TemaAcessibilidade>("padrao");
  const [tamanhoFonte, setTamanhoFonte] = useState<number>(100);
  const [hidratado, setHidratado] = useState(false);

  useEffect(() => {
    setTema(lerTemaInicial());
    setTamanhoFonte(lerFonteInicial());
    setHidratado(true);
  }, []);

  useEffect(() => {
    if (!hidratado) return;
    document.documentElement.setAttribute("data-tema", tema);
    window.localStorage.setItem("tema", tema);
  }, [tema, hidratado]);

  useEffect(() => {
    if (!hidratado) return;
    document.documentElement.style.fontSize = `${tamanhoFonte}%`;
    window.localStorage.setItem("tamanhoFonte", String(tamanhoFonte));
  }, [tamanhoFonte, hidratado]);

  const mudarTema = useCallback((novoTema: TemaAcessibilidade) => {
    if (TEMAS_VALIDOS.has(novoTema)) {
      setTema(novoTema);
    }
  }, []);

  const mudarTamanhoFonte = useCallback((novoTamanho: number) => {
    const limitado = Math.min(150, Math.max(80, Math.round(novoTamanho / 10) * 10));
    setTamanhoFonte(limitado);
  }, []);

  const resetarPreferencias = useCallback(() => {
    setTema("padrao");
    setTamanhoFonte(100);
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
