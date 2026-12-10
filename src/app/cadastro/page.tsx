import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { CadastroForm } from "@/components/auth/CadastroForm";

export const metadata: Metadata = {
  title: "Criar conta",
  description: "Crie sua conta gratuita no Guia Assis.",
  robots: { index: false, follow: false },
};

export default function CadastroPage() {
  return (
    <AuthShell
      titulo="Criar conta"
      subtitulo="Preencha seus dados abaixo. Enviaremos um código de 6 dígitos para confirmar seu e-mail."
      destaqueTitulo="Participe da comunidade local"
      destaqueTexto="Com uma conta gratuita você avalia estabelecimentos, escolhe tags úteis para outros moradores e mantém sua lista de favoritos."
      rodape={
        <>
          Já tem uma conta?{" "}
          <Link
            href="/login"
            className="font-semibold text-accent hover:underline"
          >
            Entrar
          </Link>
        </>
      }
    >
      <CadastroForm />
    </AuthShell>
  );
}
