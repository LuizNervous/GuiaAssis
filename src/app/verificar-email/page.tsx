import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerificarEmailForm } from "@/components/auth/VerificarEmailForm";

export const metadata: Metadata = {
  title: "Verificar e-mail",
  description: "Confirme o código de 6 dígitos enviado para o seu e-mail.",
  robots: { index: false, follow: false },
};

export default function VerificarEmailPage() {
  return (
    <AuthShell
      titulo="Confirme seu e-mail"
      subtitulo="Digite o código de 6 dígitos enviado para a sua caixa de entrada."
      destaqueTitulo="Verificação em duas etapas no cadastro"
      destaqueTexto="Validamos cada endereço de e-mail para proteger a comunidade contra contas falsas e garantir avaliações autênticas."
      mostrarAvisoLegal={false}
    >
      <VerificarEmailForm />
    </AuthShell>
  );
}
