import type { Metadata } from "next";
import { PerfilClient } from "@/components/PerfilClient";

export const metadata: Metadata = {
  title: "Meu Perfil",
  description:
    "Gerencie seus locais favoritos, avaliações, foto de perfil e segurança da conta no Guia Assis.",
  robots: { index: false, follow: false },
};

export default function PerfilPage() {
  return <PerfilClient />;
}
