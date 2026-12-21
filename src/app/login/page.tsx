import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Entre na sua conta do Guia Assis para favoritar e avaliar locais.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <AuthShell
      titulo="Entrar no Guia Assis"
      subtitulo="Acesse seus favoritos, avaliações e perfil em Assis Chateaubriand."
      destaqueTitulo="Sua cidade organizada em um só lugar"
      destaqueTexto="Salve seus lugares preferidos, avalie serviços locais e ajude moradores e visitantes a descobrirem o melhor da cidade."
      rodape={
        <>
          Ainda não possui conta?{" "}
          <Link
            href="/cadastro"
            className="font-semibold text-accent hover:underline"
          >
            Criar conta
          </Link>
        </>
      }
    >
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-11 animate-pulse rounded-xl bg-subtle" />
            <div className="h-11 animate-pulse rounded-xl bg-subtle" />
            <div className="h-11 animate-pulse rounded-xl bg-subtle" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
