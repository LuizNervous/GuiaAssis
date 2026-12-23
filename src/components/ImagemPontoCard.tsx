"use client";

import Image from "next/image";
import { useState } from "react";
import { urlImagemPonto } from "@/lib/imagens";

interface ImagemPontoCardProps {
  imagem: string | null;
  alt: string;
}

export function ImagemPontoCard({ imagem, alt }: ImagemPontoCardProps) {
  const [src, setSrc] = useState(() => urlImagemPonto(imagem));

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      onError={() => setSrc("/imagens/placeholder.png")}
      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
    />
  );
}
