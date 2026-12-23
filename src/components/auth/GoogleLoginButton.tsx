"use client";

import { useRouter } from "next/navigation";
import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { ApiError, fazerLoginGoogle } from "@/lib/api";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
let callbackCredencialAtual:
  | ((response: { credential?: string }) => Promise<void>)
  | null = null;
let googleSdkInicializada = false;

export function GoogleLoginButton({
  texto = "signin_with",
  destinoPosLogin = "/servicos",
}: {
  texto?: "signin_with" | "signup_with" | "continue_with";
  destinoPosLogin?: string;
}) {
  const router = useRouter();
  const { entrar } = useAuth();
  const { mostrarAlerta } = useToast();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scriptPronto, setScriptPronto] = useState(false);
  const [autenticando, setAutenticando] = useState(false);

  const aoReceberCredencial = useCallback(
    async (response: { credential?: string }) => {
      if (!response?.credential) {
        mostrarAlerta("O Google não retornou uma credencial válida.", "erro");
        return;
      }

      setAutenticando(true);
      try {
        const dados = await fazerLoginGoogle(response.credential);
        entrar(dados.usuario);
        mostrarAlerta(`Bem-vindo, ${dados.usuario.nome}!`, "sucesso", 3000);
        router.refresh();
        router.push(destinoPosLogin);
      } catch (erro) {
        const msg =
          erro instanceof ApiError
            ? erro.message
            : "Não foi possível entrar com o Google agora.";
        mostrarAlerta(msg, "erro", 5000);
      } finally {
        setAutenticando(false);
      }
    },
    [destinoPosLogin, entrar, mostrarAlerta, router],
  );

  const inicializarBotao = useCallback(() => {
    const gsi = window.google?.accounts?.id;
    const container = containerRef.current;
    if (!gsi || !container || !GOOGLE_CLIENT_ID) return;

    container.innerHTML = "";
    if (!googleSdkInicializada) {
      gsi.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (resp) => {
          const callback = callbackCredencialAtual;
          if (callback) void callback(resp);
        },
        auto_select: false,
      });
      googleSdkInicializada = true;
    }
    gsi.renderButton(container, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: texto,
      shape: "rectangular",
      logo_alignment: "left",
      width: Math.min(360, container.offsetWidth || 320),
    });
  }, [texto]);

  useEffect(() => {
    callbackCredencialAtual = aoReceberCredencial;
    return () => {
      if (callbackCredencialAtual === aoReceberCredencial) {
        callbackCredencialAtual = null;
      }
    };
  }, [aoReceberCredencial]);

  useEffect(() => {
    if (scriptPronto || window.google?.accounts?.id) {
      inicializarBotao();
    }
  }, [inicializarBotao, scriptPronto]);

  if (!GOOGLE_CLIENT_ID) return null;

  return (
    <div className="space-y-2">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={() => setScriptPronto(true)}
      />
      <div
        ref={containerRef}
        className={`flex min-h-[44px] w-full items-center justify-center ${
          autenticando ? "pointer-events-none opacity-60" : ""
        }`}
      />
      {autenticando && (
        <p className="text-center text-xs font-medium text-ink-muted">
          Autenticando com o Google...
        </p>
      )}
    </div>
  );
}
