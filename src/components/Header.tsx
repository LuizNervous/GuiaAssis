"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { urlFotoUsuario } from "@/lib/imagens";
import { AccessibilityDrawer } from "./AccessibilityDrawer";

export function Header() {
  const pathname = usePathname() || "/";
  const { usuario, ehAdmin } = useAuth();
  const [menuAberto, setMenuAberto] = useState(false);
  const [erroFoto, setErroFoto] = useState(false);
  const [rolou, setRolou] = useState(false);
  const [montado, setMontado] = useState(false);

  useEffect(() => {
    setMontado(true);
    const aoRolar = () => setRolou(window.scrollY > 12);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  const usuarioExibido = montado ? usuario : null;
  const ehAdminExibido = montado ? ehAdmin : false;

  const itensNavegacao = [
    { href: "/", label: "Início" },
    { href: "/mapa", label: "Mapa" },
    { href: "/servicos", label: "Guia de Serviços" },
    { href: "/historia", label: "História" },
    ...(ehAdminExibido ? [{ href: "/admin", label: "Painel Admin" }] : []),
  ];

  const fotoSrc =
    usuarioExibido && !erroFoto
      ? urlFotoUsuario(usuarioExibido.foto_url)
      : "/imagens/IUsuario.png";

  return (
    <>
      <header
        className={`sticky top-0 z-[900] w-full border-b backdrop-blur-md transition-all duration-300 ${
          rolou
            ? "border-line-strong/80 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.22)]"
            : "border-line"
        }`}
        style={{ backgroundColor: "var(--bg-header)" }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          {/* Marca */}
          <Link
            href="/"
            className="group flex items-center gap-3 rounded-lg py-0.5 focus-visible:outline-none"
          >
            <Image
              src="/imagens/icone.png"
              alt="Brasão do Guia Assis"
              width={42}
              height={42}
              priority
              className="h-10 w-10 shrink-0 rounded-lg object-contain transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-rotate-3"
            />
            <div className="leading-tight">
              <span className="block font-display text-lg font-bold tracking-tight text-ink transition-colors group-hover:text-accent">
                Guia Assis
              </span>
              <span className="block text-xs text-ink-muted">
                Assis Chateaubriand, PR
              </span>
            </div>
          </Link>

          {/* Navegação principal (desktop) */}
          <nav aria-label="Navegação principal" className="hidden md:block">
            <ul className="flex items-center gap-1 lg:gap-2">
              {itensNavegacao.map((item) => {
                const ativo =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={ativo ? "page" : undefined}
                      className={`nav-link-moderno inline-block rounded-lg px-3.5 py-2 text-sm font-medium ${
                        ativo
                          ? "bg-accent-soft/80 text-accent"
                          : "text-ink-secondary hover:bg-subtle/70 hover:text-ink"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Ações à direita */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMenuAberto(true)}
              aria-expanded={menuAberto}
              aria-controls="menuConfiguracoes"
              aria-label="Abrir menu e opções de acessibilidade"
              className="btn-sutil group inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-accent/60 hover:bg-subtle sm:px-3.5"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4 text-accent transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="5" r="2" />
                <path d="M5 9h14" />
                <path d="M12 9v11" />
                <path d="m9 20 3-5 3 5" />
              </svg>
              <span className="hidden sm:inline">Acessibilidade</span>
              <span className="sm:hidden">Menu</span>
            </button>

            <Link
              href={usuarioExibido ? "/perfil" : "/login"}
              aria-label={
                usuarioExibido
                  ? `Abrir perfil de ${usuarioExibido.nome}`
                  : "Entrar na sua conta"
              }
              title={usuarioExibido ? usuarioExibido.nome : "Entrar"}
              className="btn-sutil group flex items-center gap-2 rounded-full border border-line bg-surface p-1 pr-1 hover:border-accent sm:pr-3"
            >
              <Image
                src={fotoSrc}
                alt={usuarioExibido ? usuarioExibido.nome : "Usuário"}
                width={34}
                height={34}
                onError={() => setErroFoto(true)}
                className="h-8 w-8 rounded-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="hidden max-w-28 truncate text-xs font-semibold text-ink transition-colors group-hover:text-accent sm:inline">
                {usuarioExibido ? usuarioExibido.nome.split(" ")[0] : "Entrar"}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <AccessibilityDrawer
        aberto={menuAberto}
        aoFechar={() => setMenuAberto(false)}
        itensNavegacao={itensNavegacao}
        rotaAtual={pathname}
      />
    </>
  );
}
