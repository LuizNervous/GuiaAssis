import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { RecuperarSenhaForm } from "@/components/auth/RecuperarSenhaForm";

export const metadata: Metadata = {
  title: "Recuperar senha",
  description: "Redefina sua senha com segurança no Guia Assis.",
  robots: { index: false, follow: false },
};

export default function RecuperarSenhaPage() {
  return (
    <AuthShell
      titulo="Recuperar senha"
      subtitulo="Siga os dois passos abaixo para criar uma nova senha com segurança."
      destaqueTitulo="Proteção imediata de sessão"
      destaqueTexto="Ao concluir a redefinição, todas as sessões anteriores da sua conta são invalidadas automaticamente no servidor."
      mostrarAvisoLegal={false}
      rodape={
        <>
          Lembrou da senha?{" "}
          <Link
            href="/login"
            className="font-semibold text-accent hover:underline"
          >
            Voltar para o login
          </Link>
        </>
      }
    >
      <RecuperarSenhaForm />
    </AuthShell>
  );
}
