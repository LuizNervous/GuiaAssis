"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type DirecaoReveal = "up" | "left" | "right" | "scale";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  direcao?: DirecaoReveal;
  delayMs?: number;
  threshold?: number;
}

const CLASSE_DIRECAO: Record<DirecaoReveal, string> = {
  up: "reveal-up",
  left: "reveal-left",
  right: "reveal-right",
  scale: "reveal-scale",
};

export function ScrollReveal({
  children,
  className = "",
  direcao = "up",
  delayMs = 0,
  threshold = 0.12,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const quadro = window.requestAnimationFrame(() => setVisivel(true));
      return () => window.cancelAnimationFrame(quadro);
    }

    const observer = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (entrada.isIntersecting) {
            setVisivel(true);
            observer.unobserve(el);
            break;
          }
        }
      },
      { threshold, rootMargin: "0px 0px -36px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`reveal-base ${CLASSE_DIRECAO[direcao]} ${
        visivel ? "reveal-visivel" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
